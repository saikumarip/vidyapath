import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { Type } from '@google/genai';
import { requireAdmin, requireAuth } from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';
import { getGeminiClient } from './src/lib/gemini.ts';
import {
  createStudyGoal,
  deleteBookmarkById,
  deleteStudyGoalById,
  getUserDashboardData,
  isPrimaryAdminEmail,
  recordPaperDownload,
  recordQuizAttempt,
  toggleBookmark,
  updateStudyGoalStatus,
  updateUserProfile,
} from './src/db/users.ts';
import {
  createCustomQuiz,
  createPlatformItem,
  createStudyResource,
  createSyllabusEntry,
  createUploadedPaper,
  deleteCustomQuiz,
  deletePlatformItem,
  deleteStudyResource,
  deleteSyllabusEntry,
  deleteUploadedPaper,
  getAdminOverviewStats,
  getStudyResourcePdf,
  getUploadedPaperPdf,
  listBoardsWithMeta,
  listCustomQuizzes,
  listPlatformItems,
  listStudyResourcesMetadata,
  listSyllabusEntries,
  listUploadedPapersMetadata,
  seedBoardCatalogData,
  updateCustomQuiz,
  updateStudyResource,
  updateSyllabusEntry,
  updateUploadedPaper,
  updateUserRole,
} from './src/db/platform.ts';
import { BOARD_SYLLABUS_CATALOG, EDUCATION_BOARDS } from './src/data/boardsCatalog.ts';
import { MULTI_BOARD_QUIZZES } from './src/data/quizzesCatalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB

function sanitizeHttpUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function sanitizeFileName(raw: unknown, fallback = 'document.pdf'): string {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9._-]/g, '_');
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function validateBase64Pdf(base64Raw: unknown): { base64: string; bytes: number } {
  if (typeof base64Raw !== 'string' || !base64Raw.trim()) {
    throw new Error('PDF file data is required.');
  }
  const normalized = base64Raw.replace(/^data:application\/pdf;base64,/i, '').trim();
  const buffer = Buffer.from(normalized, 'base64');
  if (buffer.length === 0 || buffer.length > MAX_PDF_BYTES) {
    throw new Error('PDF file must be non-empty and under 5 MB.');
  }
  const magic = buffer.subarray(0, 5).toString('ascii');
  if (magic !== '%PDF-') {
    throw new Error('Uploaded file must be a valid PDF document.');
  }
  return { base64: buffer.toString('base64'), bytes: buffer.length };
}

function inferBoardCode(rawBoardCode: unknown, folderGroup: string, examName: string): string {
  const valid = new Set(['AP_BOARD', 'CBSE', 'ICSE', 'ISC', 'ENTRANCE', 'EAPCET']);
  if (typeof rawBoardCode === 'string' && valid.has(rawBoardCode)) {
    return rawBoardCode === 'EAPCET' ? 'ENTRANCE' : rawBoardCode;
  }
  const upperExam = examName.toUpperCase();
  if (folderGroup === 'CBSE' || upperExam.includes('CBSE')) return 'CBSE';
  if (folderGroup === 'ICSE' || upperExam.includes('ICSE')) return 'ICSE';
  if (folderGroup === 'ISC' || upperExam.includes('ISC')) return 'ISC';
  if (folderGroup === 'Entrance Exams' || upperExam.includes('EAPCET') || upperExam.includes('EAMCET')) {
    return 'ENTRANCE';
  }
  return 'AP_BOARD';
}

const aiRateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkAiRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowMs = 60_000;
  const maxRequests = 30;
  const existing = aiRateBuckets.get(ip);
  if (!existing || existing.resetAt <= now) {
    aiRateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (existing.count >= maxRequests) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function classifyGeminiError(error: any): { statusCode: number; message: string; retryable: boolean } {
  const rawMessage = String(error?.message || error || '');
  const numericStatus =
    typeof error?.status === 'number'
      ? error.status
      : typeof error?.statusCode === 'number'
        ? error.statusCode
        : 0;

  if (
    rawMessage.includes('GEMINI_API_KEY is not configured') ||
    rawMessage.includes('API_KEY_INVALID') ||
    numericStatus === 401
  ) {
    return {
      statusCode: 503,
      message:
        'Live AI generation requires GEMINI_API_KEY to be configured in Settings > Secrets on the server.',
      retryable: false,
    };
  }
  if (numericStatus === 403 || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      statusCode: 403,
      message:
        'AI API key permission was denied. Check GEMINI_API_KEY in Settings > Secrets.',
      retryable: false,
    };
  }
  if (numericStatus === 429 || rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('"code":429')) {
    return {
      statusCode: 429,
      message: 'AI service rate limit reached temporarily. Please wait a moment and try again.',
      retryable: true,
    };
  }
  if (
    numericStatus === 503 ||
    rawMessage.includes('503') ||
    rawMessage.includes('UNAVAILABLE') ||
    rawMessage.includes('high demand') ||
    rawMessage.includes('timed out')
  ) {
    return {
      statusCode: 503,
      message: 'AI provider is temporarily busy (503). Please retry in a few seconds.',
      retryable: true,
    };
  }
  if (numericStatus === 400) {
    return {
      statusCode: 400,
      message: rawMessage || 'Invalid AI request parameters.',
      retryable: false,
    };
  }
  return {
    statusCode: numericStatus >= 400 && numericStatus < 600 ? numericStatus : 500,
    message: rawMessage || 'Unable to reach the AI service right now.',
    retryable: true,
  };
}

async function generateGeminiWithResilience<T>(
  runner: (model: string) => Promise<T>,
  timeoutMs = 18_000
): Promise<T> {
  const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  let lastError: any;

  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i];
    try {
      const result = await Promise.race([
        runner(model),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI request timed out (503)')), timeoutMs)
        ),
      ]);
      return result;
    } catch (err: any) {
      lastError = err;
      const classified = classifyGeminiError(err);
      if (!classified.retryable || i === modelsToTry.length - 1) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 450 * (i + 1)));
    }
  }
  throw lastError;
}

const EAPCET_BACKUP_QUESTION_BANK = [
  {
    stream: 'Engineering',
    subject: 'Mathematics',
    topic: 'Matrices & Determinants',
    question: 'If A is a 3×3 matrix with |A| = 4, then what is |2A|?',
    options: ['8', '16', '32', '64'],
    answer: '32',
    explanation: 'For an n×n matrix A, |kA| = kⁿ|A| = 2³ × 4 = 8 × 4 = 32.',
  },
  {
    stream: 'Engineering',
    subject: 'Mathematics',
    topic: 'Complex Numbers',
    question: 'What is the modulus of the complex number (3 + 4i) / (1 - 2i)?',
    options: ['√5', '5', '√3', '25'],
    answer: '√5',
    explanation: '|z₁/z₂| = |3+4i| / |1-2i| = 5 / √5 = √5.',
  },
  {
    stream: 'Engineering',
    subject: 'Mathematics',
    topic: 'Calculus — Limits',
    question: 'Evaluate lim(x→0) [ (1 - cos 2x) / x² ]:',
    options: ['0', '1', '2', '4'],
    answer: '2',
    explanation: '1 - cos 2x = 2 sin²x, so lim(x→0) 2(sin x / x)² = 2(1)² = 2.',
  },
  {
    stream: 'Engineering',
    subject: 'Mathematics',
    topic: 'Vectors & 3D Geometry',
    question: 'What is the angle between vectors a⃗ = i + j and b⃗ = j + k?',
    options: ['30°', '45°', '60°', '90°'],
    answer: '60°',
    explanation: 'cos θ = (a⃗·b⃗)/(|a⃗||b⃗|) = 1 / (√2 × √2) = 1/2 ⇒ θ = 60°.',
  },
  {
    stream: 'Engineering',
    subject: 'Physics',
    topic: 'Current Electricity',
    question: 'Three 6 Ω resistors are connected in parallel. What is their equivalent resistance?',
    options: ['18 Ω', '6 Ω', '2 Ω', '3 Ω'],
    answer: '2 Ω',
    explanation: '1/Req = 1/6 + 1/6 + 1/6 = 3/6 = 1/2 ⇒ Req = 2 Ω.',
  },
  {
    stream: 'Engineering',
    subject: 'Physics',
    topic: 'Work, Energy & Power',
    question: 'If the kinetic energy of a body increases by 300%, by what percentage does its linear momentum increase?',
    options: ['50%', '100%', '150%', '200%'],
    answer: '100%',
    explanation: 'K₂ = 4K₁ ⇒ p₂ = √(2m·4K₁) = 2p₁, which is a 100% increase.',
  },
  {
    stream: 'Engineering',
    subject: 'Physics',
    topic: 'Semiconductors',
    question: 'In a full-wave rectifier operating at 50 Hz input AC frequency, what is the fundamental ripple frequency in the output?',
    options: ['25 Hz', '50 Hz', '100 Hz', '200 Hz'],
    answer: '100 Hz',
    explanation: 'A full-wave rectifier produces two output pulses per AC cycle, so f_out = 2 × 50 Hz = 100 Hz.',
  },
  {
    stream: 'Engineering',
    subject: 'Chemistry',
    topic: 'Chemical Equilibrium',
    question: 'For N₂(g) + 3H₂(g) ⇌ 2NH₃(g), what is the relation between Kp and Kc?',
    options: ['Kp = Kc(RT)²', 'Kp = Kc(RT)⁻²', 'Kp = Kc(RT)', 'Kp = Kc'],
    answer: 'Kp = Kc(RT)⁻²',
    explanation: 'Δn = 2 - (1 + 3) = -2; therefore Kp = Kc(RT)^Δn = Kc(RT)⁻².',
  },
  {
    stream: 'Engineering',
    subject: 'Chemistry',
    topic: 'Atomic Structure',
    question: 'How many radial nodes are present in a 3p orbital?',
    options: ['0', '1', '2', '3'],
    answer: '1',
    explanation: 'Number of radial nodes = n - l - 1 = 3 - 1 - 1 = 1.',
  },
  {
    stream: 'Agriculture & Pharmacy',
    subject: 'Botany',
    topic: 'Plant Growth Regulators',
    question: 'Which phytohormone promotes apical dominance and rooting in stem cuttings?',
    options: ['Gibberellin', 'Auxin (IAA)', 'Cytokinin', 'Abscisic acid'],
    answer: 'Auxin (IAA)',
    explanation: 'Auxins stimulate adventitious root initiation in cuttings and maintain apical dominance.',
  },
  {
    stream: 'Agriculture & Pharmacy',
    subject: 'Botany',
    topic: 'Molecular Biology',
    question: 'Which enzyme synthesizes an RNA primer during DNA replication?',
    options: ['DNA Polymerase III', 'RNA Primase', 'DNA Helicase', 'DNA Ligase'],
    answer: 'RNA Primase',
    explanation: 'Primase synthesizes short RNA primers providing free 3′-OH ends for DNA polymerase.',
  },
  {
    stream: 'Agriculture & Pharmacy',
    subject: 'Zoology',
    topic: 'Human Circulation',
    question: 'Which heart chamber receives oxygenated blood directly from the pulmonary veins?',
    options: ['Right atrium', 'Left atrium', 'Right ventricle', 'Left ventricle'],
    answer: 'Left atrium',
    explanation: 'Pulmonary veins carry oxygenated blood from lungs into the left atrium.',
  },
  {
    stream: 'Agriculture & Pharmacy',
    subject: 'Zoology',
    topic: 'Endocrinology',
    question: 'Deficiency of antidiuretic hormone (ADH / Vasopressin) leads to:',
    options: ['Diabetes mellitus', 'Diabetes insipidus', 'Acromegaly', 'Cretinism'],
    answer: 'Diabetes insipidus',
    explanation: 'Hyposecretion of ADH reduces water reabsorption in collecting ducts, causing Diabetes insipidus.',
  },
  {
    stream: 'Agriculture & Pharmacy',
    subject: 'Physics',
    topic: 'Ray Optics',
    question: 'Total internal reflection occurs when light travels from:',
    options: [
      'Rarer to denser medium at any angle',
      'Denser to rarer medium with i > critical angle',
      'Denser to rarer medium with i < critical angle',
      'Air to glass at 45°',
    ],
    answer: 'Denser to rarer medium with i > critical angle',
    explanation: 'TIR requires light moving from higher to lower refractive index at angle of incidence exceeding critical angle.',
  },
  {
    stream: 'Agriculture & Pharmacy',
    subject: 'Chemistry',
    topic: 'Solutions & Colligative Properties',
    question: 'Which aqueous solution of equal molality (0.1 m) exhibits the highest boiling point elevation?',
    options: ['Glucose', 'NaCl', 'CaCl₂', 'Al₂(SO₄)₃'],
    answer: 'Al₂(SO₄)₃',
    explanation: 'ΔTb = i·Kb·m. Al₂(SO₄)₃ dissociates into 5 ions (i ≈ 5), highest among the choices.',
  },
];

function buildBackupQuizPayload(params: {
  boardCode: string;
  examName: string;
  classLevel: string;
  streamName: string;
  subjectName: string;
  chapterName: string;
  difficulty: string;
  questionCount: number;
}) {
  const { boardCode, examName, classLevel, streamName, subjectName, chapterName, difficulty, questionCount } = params;
  const targetCount = Math.min(30, Math.max(5, Number(questionCount) || 5));
  const upperBoard = boardCode.toUpperCase();
  const isEapcet = upperBoard === 'EAPCET' || upperBoard === 'ENTRANCE' || examName.toUpperCase().includes('EAPCET');

  const pool: Array<{ topic: string; question: string; options: string[]; answer: string; explanation: string; score: number }> = [];

  if (isEapcet) {
    const subjLower = subjectName.toLowerCase();
    const streamLower = streamName.toLowerCase();
    EAPCET_BACKUP_QUESTION_BANK.forEach((item) => {
      let score = 1;
      if (subjLower !== 'all subjects' && item.subject.toLowerCase().includes(subjLower)) score += 6;
      if (streamLower.includes('agri') || streamLower.includes('bipc') || streamLower.includes('pharm')) {
        if (item.stream === 'Agriculture & Pharmacy') score += 4;
      } else if (item.stream === 'Engineering') {
        score += 4;
      }
      pool.push({
        topic: `${item.subject} — ${item.topic}`,
        question: item.question,
        options: item.options,
        answer: item.answer,
        explanation: item.explanation,
        score,
      });
    });
  }

  MULTI_BOARD_QUIZZES.forEach((q) => {
    let score = 0;
    if (q.boardCode === boardCode) score += 5;
    if (q.classLevel === classLevel) score += 3;
    if (q.subjectName.toLowerCase().includes(subjectName.toLowerCase())) score += 4;
    if (q.streamName.toLowerCase().includes(streamName.toLowerCase())) score += 2;
    q.questions.forEach((item) => {
      pool.push({
        topic: item.topic || q.subjectName,
        question: item.question,
        options: item.options,
        answer: item.answer,
        explanation: item.explanation,
        score,
      });
    });
  });

  pool.sort((a, b) => b.score - a.score);
  const deduped: typeof pool = [];
  const seen = new Set<string>();
  for (const q of pool) {
    if (!seen.has(q.question)) {
      seen.add(q.question);
      deduped.push(q);
    }
    if (deduped.length >= targetCount) break;
  }

  const questions = deduped.map((q, idx) => ({
    qNumber: idx + 1,
    topic: q.topic,
    question: q.question,
    options: q.options,
    answer: q.answer,
    explanation: q.explanation,
  }));

  const labelExam = isEapcet ? examName || 'AP & TG EAPCET' : boardCode;
  return {
    id: `backup-quiz-${Date.now()}`,
    boardCode: isEapcet ? 'EAPCET' : boardCode,
    boardName: isEapcet ? `${labelExam} Practice` : boardCode,
    classLevel: isEapcet ? 'Entrance' : classLevel,
    streamName,
    subjectName,
    chapterName: chapterName || 'Mixed High-Yield Topics',
    title: `${labelExam} ${subjectName} — Backup Question Bank (${questions.length} Qs)`,
    description: `Curated ${labelExam} (${streamName}) backup practice bank for ${subjectName} (${chapterName || 'Full Syllabus'}).`,
    sourceType: 'Backup Question Bank',
    difficulty: difficulty || 'Standard',
    durationMinutes: Math.max(8, questions.length * 2),
    questions,
  };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '10mb' }));

  // Idempotent seed for education boards, classes, streams, sessions, subjects
  await seedBoardCatalogData();

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // =========================================================
  // AI Education & Multi-Board Study Assistant (Server-Side @google/genai)
  // =========================================================
  app.post('/api/ai/assistant', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rate = checkAiRateLimit(clientIp);
    if (!rate.allowed) {
      return res.status(429).json({
        error: `Too many AI requests. Please wait ${rate.retryAfterSec} seconds and try again.`,
        retryable: true,
      });
    }

    try {
      const { messages, studentContext } = req.body || {};
      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Please enter a question for the AI Assistant.' });
      }

      const cleanTurns = messages
        .slice(-16)
        .filter(
          (m: any) =>
            m &&
            (m.role === 'user' || m.role === 'model') &&
            typeof m.text === 'string' &&
            m.text.trim().length > 0
        )
        .map((m: any) => ({
          role: m.role as 'user' | 'model',
          parts: [{ text: m.text.trim().slice(0, 2800) }],
        }));

      if (cleanTurns.length === 0 || cleanTurns[cleanTurns.length - 1].role !== 'user') {
        return res.status(400).json({ error: 'Invalid conversation turn.' });
      }

      const contextLines: string[] = [];
      if (studentContext && typeof studentContext === 'object') {
        if (typeof studentContext.boardCode === 'string' && studentContext.boardCode) {
          contextLines.push(`Selected Education Board / Exam: ${studentContext.boardCode.slice(0, 40)}`);
        }
        if (typeof studentContext.examName === 'string' && studentContext.examName) {
          contextLines.push(`Target Entrance Exam: ${studentContext.examName.slice(0, 60)}`);
        }
        if (typeof studentContext.classLevel === 'string' && studentContext.classLevel) {
          contextLines.push(`Class Level: ${studentContext.classLevel.slice(0, 30)}`);
        }
        if (typeof studentContext.subject === 'string' && studentContext.subject) {
          contextLines.push(`Focus Subject: ${studentContext.subject.slice(0, 80)}`);
        }
        if (typeof studentContext.studyMode === 'string' && studentContext.studyMode) {
          contextLines.push(`Requested Study Mode: ${studentContext.studyMode.slice(0, 60)}`);
        }
        if (typeof studentContext.educationStage === 'string' && studentContext.educationStage) {
          contextLines.push(`Student Stage: ${studentContext.educationStage.slice(0, 60)}`);
        }
        if (typeof studentContext.preferredStream === 'string' && studentContext.preferredStream) {
          contextLines.push(`Stream Interest: ${studentContext.preferredStream.slice(0, 80)}`);
        }
        if (typeof studentContext.targetExam === 'string' && studentContext.targetExam) {
          contextLines.push(`Target Exam: ${studentContext.targetExam.slice(0, 80)}`);
        }
        if (typeof studentContext.stateName === 'string' && studentContext.stateName) {
          contextLines.push(`State: ${studentContext.stateName.slice(0, 60)}`);
        }
      }

      const systemInstruction = [
        'You are the VidyaPath Multi-Board & Entrance AI Education Assistant supporting Indian students across Andhra Pradesh State Board (SSC, Intermediate, AP POLYCET), CBSE (Class 10, 11, 12), ICSE (Class 10), ISC (Class 11, 12), and competitive exams including AP EAPCET (APSCHE) & TG EAPCET / TS EAMCET (TGCHE), JEE Main, NEET UG, and CUET.',
        'Capabilities you must deliver cleanly:',
        '1. Explain questions from official previous-year or sample question papers (including AP EAPCET, TG EAPCET, CBSE, ICSE, ISC, AP SSC/Inter/POLYCET) step by step with formulas and shortcuts.',
        '2. Explain difficult chapters clearly and create structured chapter-wise revision notes with formulas and key definitions.',
        '3. Generate practice questions when requested — ALWAYS prefix any practice question you generate with a clear heading: "[AI-Generated Practice Question — Not an Official Exam Paper]" so students strictly distinguish AI practice material from official previous-year papers.',
        '4. Know EAPCET exam structure accurately: 160 MCQs in 3 hours (+1 mark, no negative marking) — Engineering: Mathematics (80), Physics (40), Chemistry (40); Agriculture & Pharmacy: Botany (40), Zoology (40), Physics (40), Chemistry (40). Official portals: cets.apsche.ap.gov.in (AP EAPCET) and eapcet.tgche.ac.in (TG EAPCET).',
        '5. Recommend relevant previous-year papers on StudentPath honestly (never invent unverified external links or claim unavailable years exist — e.g., AP EAPCET 2016 Eng, AP 2016-2024 BiPC, and TG EAPCET BiPC direct PDFs are not hosted externally).',
        contextLines.length > 0 ? `Active Student & Study Context:\n${contextLines.join('\n')}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const ai = getGeminiClient();
      const response = await generateGeminiWithResilience((model) =>
        ai.models.generateContent({
          model,
          contents: cleanTurns,
          config: {
            systemInstruction,
          },
        })
      );

      const replyText = (response.text || '').trim();
      if (!replyText) {
        return res.status(502).json({ error: 'The AI Assistant returned an empty response. Please try again.' });
      }

      res.json({ reply: replyText });
    } catch (error: any) {
      console.error('AI Assistant error:', error);
      const classified = classifyGeminiError(error);
      res.status(classified.statusCode).json({
        error: classified.message,
        retryable: classified.retryable,
      });
    }
  });

  // =========================================================
  // AI Structured Quiz Generator (Strictly Tagged AI-Generated Practice + Resilient Fallback)
  // =========================================================
  app.post('/api/ai/generate-quiz', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rate = checkAiRateLimit(clientIp);
    if (!rate.allowed) {
      return res.status(429).json({
        error: `Too many quiz generation requests. Please wait ${rate.retryAfterSec} seconds.`,
        retryable: true,
      });
    }

    const {
      boardCode = 'CBSE',
      examName = '',
      classLevel = '10th',
      streamName = 'General',
      subjectName = 'Mathematics',
      chapterName = 'Full Syllabus',
      difficulty = 'Standard',
      questionCount = 5,
      requireLiveAi = false,
    } = req.body || {};

    const safeCount = Math.min(30, Math.max(3, Number(questionCount) || 5));
    const safeBoard = String(boardCode).slice(0, 30);
    const safeExamName = String(examName || '').slice(0, 60);
    const safeClass = String(classLevel).slice(0, 20);
    const safeStream = String(streamName).slice(0, 60);
    const safeSubject = String(subjectName).slice(0, 80);
    const safeChapter = String(chapterName || 'Full Syllabus').slice(0, 120);
    const safeDifficulty = String(difficulty || 'Standard').slice(0, 30);
    const isEapcet =
      safeBoard === 'EAPCET' ||
      safeBoard === 'ENTRANCE' ||
      safeExamName.toUpperCase().includes('EAPCET') ||
      safeExamName.toUpperCase().includes('EAMCET');

    try {
      const prompt = [
        isEapcet
          ? `Create ${safeCount} original, syllabus-aligned multiple-choice practice questions modeled on ${safeExamName || 'AP & TG EAPCET'} (${safeStream} stream).`
          : `Create ${safeCount} original, board-syllabus-aligned multiple-choice practice questions for an Indian school student.`,
        isEapcet ? `Entrance Exam: ${safeExamName || 'AP EAPCET / TG EAPCET'}` : `Education Board: ${safeBoard}`,
        `Class / Level: ${safeClass}`,
        `Stream: ${safeStream}`,
        `Subject: ${safeSubject}`,
        `Chapter / Focus Topic: ${safeChapter}`,
        `Difficulty Level: ${safeDifficulty}`,
        `Rules:`,
        `- Every question must have exactly 4 distinct options.`,
        `- The 'answer' string MUST match one of the 4 strings in 'options' character-for-character.`,
        `- Include a concise step-by-step explanation for every question (with formulas/shortcuts where relevant).`,
        isEapcet
          ? `- Align depth and speed-solving style strictly to ${safeExamName || 'AP & TG EAPCET'} Intermediate MPC/BiPC syllabus (+1 mark, 4 choices).`
          : `- Align notation, SI units, and curriculum depth strictly to ${safeBoard} Class ${safeClass}.`,
      ].join('\n');

      const ai = getGeminiClient();
      const response = await generateGeminiWithResilience(
        (model) =>
          ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              systemInstruction:
                'You are an expert Indian curriculum and entrance exam designer creating original AI-generated practice MCQs strictly aligned to AP State Board, CBSE, ICSE, ISC, AP EAPCET, and TG EAPCET syllabi.',
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  questions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        qNumber: { type: Type.INTEGER },
                        topic: { type: Type.STRING },
                        question: { type: Type.STRING },
                        options: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                        },
                        answer: { type: Type.STRING },
                        explanation: { type: Type.STRING },
                      },
                      required: ['qNumber', 'question', 'options', 'answer', 'explanation'],
                    },
                  },
                },
                required: ['title', 'description', 'questions'],
              },
            },
          }),
        safeCount >= 15 ? 30_000 : 22_000
      );

      const parsed = JSON.parse((response.text || '{}').trim());
      if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        throw new Error('AI returned an empty question list (503).');
      }

      const boardDisplayMap: Record<string, string> = {
        AP_BOARD: 'AP State Board',
        CBSE: 'CBSE Board',
        ICSE: 'ICSE Board',
        ISC: 'ISC Board',
        EAPCET: safeExamName || 'AP & TG EAPCET',
        ENTRANCE: safeExamName || 'AP & TG EAPCET',
      };

      const sanitizedQuestions = parsed.questions.map((q: any, idx: number) => {
        const opts =
          Array.isArray(q.options) && q.options.length >= 2
            ? q.options.slice(0, 4).map((o: any) => String(o))
            : ['Option A', 'Option B', 'Option C', 'Option D'];
        const rawAns = String(q.answer || opts[0]);
        const validAns = opts.includes(rawAns) ? rawAns : opts[0];
        return {
          qNumber: idx + 1,
          topic: typeof q.topic === 'string' && q.topic ? q.topic : safeChapter,
          question: String(q.question || ''),
          options: opts,
          answer: validAns,
          explanation: String(q.explanation || 'Review the corresponding syllabus concept.'),
        };
      });

      const quiz = {
        id: `ai-quiz-${Date.now()}`,
        boardCode: isEapcet ? 'EAPCET' : safeBoard,
        boardName: boardDisplayMap[safeBoard] || safeExamName || safeBoard,
        classLevel: isEapcet ? 'Entrance' : safeClass,
        streamName: safeStream,
        subjectName: safeSubject,
        chapterName: safeChapter,
        title: String(
          parsed.title ||
            (isEapcet
              ? `${safeExamName || 'EAPCET'} ${safeSubject} AI Practice (${safeChapter})`
              : `${safeBoard} Class ${safeClass} ${safeSubject} AI Practice Quiz`)
        ),
        description: String(
          parsed.description ||
            `AI-Generated Practice Quiz aligned with ${isEapcet ? safeExamName || 'AP & TG EAPCET' : `${safeBoard} Class ${safeClass}`} ${safeSubject} (${safeChapter}).`
        ),
        sourceType: 'AI-Generated Practice',
        difficulty: safeDifficulty,
        durationMinutes: Math.max(8, sanitizedQuestions.length * 2),
        questions: sanitizedQuestions,
      };

      res.json({ quiz, fallbackUsed: false });
    } catch (error: any) {
      console.error('AI Quiz generation error:', error);
      const classified = classifyGeminiError(error);

      if (requireLiveAi) {
        return res.status(classified.statusCode).json({
          error: classified.message,
          retryable: classified.retryable,
          statusCode: classified.statusCode,
        });
      }

      const backupQuiz = buildBackupQuizPayload({
        boardCode: safeBoard,
        examName: safeExamName,
        classLevel: safeClass,
        streamName: safeStream,
        subjectName: safeSubject,
        chapterName: safeChapter,
        difficulty: safeDifficulty,
        questionCount: safeCount,
      });

      res.json({
        quiz: backupQuiz,
        fallbackUsed: true,
        aiStatusCode: classified.statusCode,
        fallbackReason: classified.message,
        retryable: classified.retryable,
      });
    }
  });

  // =========================================================
  // Public Content Routes (Boards, Syllabus, Quizzes, Papers, Resources, Platform Info)
  // =========================================================
  app.get('/api/boards', async (_req, res) => {
    try {
      const meta = await listBoardsWithMeta();
      res.json({
        boards: EDUCATION_BOARDS,
        dbMeta: meta,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load education boards' });
    }
  });

  app.get('/api/syllabus', async (req, res) => {
    try {
      const dbEntries = await listSyllabusEntries();
      const boardNameMap: Record<string, string> = {
        AP_BOARD: 'AP State Board',
        CBSE: 'CBSE Board',
        ICSE: 'ICSE Board',
        ISC: 'ISC Board',
      };
      const mappedCustom = dbEntries.map((s) => {
        let chapters: any[] = [];
        try {
          chapters = JSON.parse(s.chaptersJson || '[]');
        } catch {
          chapters = [];
        }
        return {
          id: `custom-syl-${s.id}`,
          dbId: s.id,
          boardCode: s.boardCode,
          boardName: boardNameMap[s.boardCode] || s.boardCode,
          classLevel: s.classLevel,
          streamName: s.streamName,
          subjectCode: s.subjectCode,
          subjectName: s.subjectName,
          academicSession: s.academicSession,
          revisionYear: s.revisionYear,
          chapters,
          practicalSyllabus: s.practicalSyllabus,
          curriculumPdfUrl: s.curriculumPdfUrl || undefined,
          curriculumPdfSource: 'Admin Published Syllabus',
          officialWebsite: s.officialWebsite || 'https://cbseacademic.nic.in/',
          isCustomUploaded: true,
        };
      });

      const boardFilter = typeof req.query.board === 'string' ? req.query.board : '';
      const classFilter = typeof req.query.classLevel === 'string' ? req.query.classLevel : '';

      const combined = [...mappedCustom, ...BOARD_SYLLABUS_CATALOG].filter((item) => {
        if (boardFilter && boardFilter !== 'ALL' && item.boardCode !== boardFilter) return false;
        if (classFilter && classFilter !== 'ALL' && item.classLevel !== classFilter) return false;
        return true;
      });

      res.json({ syllabi: combined, customCount: mappedCustom.length });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load syllabi' });
    }
  });

  app.get('/api/quizzes', async (req, res) => {
    try {
      const dbQuizzes = await listCustomQuizzes();
      const boardNameMap: Record<string, string> = {
        AP_BOARD: 'AP State Board',
        CBSE: 'CBSE Board',
        ICSE: 'ICSE Board',
        ISC: 'ISC Board',
        EAPCET: 'AP & TG EAPCET',
      };

      const mappedCustom = dbQuizzes.map((q) => {
        let questions: any[] = [];
        try {
          questions = JSON.parse(q.questionsJson || '[]');
        } catch {
          questions = [];
        }
        return {
          id: `custom-quiz-${q.id}`,
          dbId: q.id,
          boardCode: q.boardCode,
          boardName: boardNameMap[q.boardCode] || q.boardCode,
          classLevel: q.classLevel,
          streamName: q.streamName,
          subjectName: q.subjectName,
          chapterName: q.chapterName,
          title: q.title,
          description: q.description,
          sourceType: q.sourceType || 'Admin Curated',
          difficulty: q.difficulty || 'Standard',
          durationMinutes: q.durationMinutes || 15,
          questions,
          isCustomUploaded: true,
        };
      });

      const boardFilter = typeof req.query.board === 'string' ? req.query.board : '';
      const classFilter = typeof req.query.classLevel === 'string' ? req.query.classLevel : '';

      const combined = [...mappedCustom, ...MULTI_BOARD_QUIZZES].filter((item) => {
        if (boardFilter && boardFilter !== 'ALL' && item.boardCode !== boardFilter) return false;
        if (classFilter && classFilter !== 'ALL' && item.classLevel !== classFilter) return false;
        return true;
      });

      res.json({ quizzes: combined, customCount: mappedCustom.length });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load quizzes' });
    }
  });

  app.get('/api/papers/uploaded', async (_req, res) => {
    try {
      const papers = await listUploadedPapersMetadata();
      res.json({ papers });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load uploaded papers' });
    }
  });

  app.get('/api/papers/uploaded/:id/pdf', async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid paper ID' });
      }
      const doc = await getUploadedPaperPdf(id);
      if (!doc) {
        return res.status(404).json({ error: 'Question paper PDF not found' });
      }
      if (!doc.pdfContent && doc.externalPdfUrl) {
        const cleanRedirect = sanitizeHttpUrl(doc.externalPdfUrl);
        if (cleanRedirect) {
          return res.redirect(302, cleanRedirect);
        }
      }
      if (!doc.pdfContent) {
        return res.status(404).json({ error: 'Question paper PDF not found' });
      }
      const pdfBuffer = Buffer.from(doc.pdfContent, 'base64');
      const safeName = sanitizeFileName(doc.fileName, `paper-${id}.pdf`);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
      res.setHeader('Content-Length', String(pdfBuffer.length));
      res.send(pdfBuffer);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to stream paper PDF' });
    }
  });

  app.get('/api/resources', async (_req, res) => {
    try {
      const resources = await listStudyResourcesMetadata();
      res.json({ resources });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load study resources' });
    }
  });

  app.get('/api/resources/:id/pdf', async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid resource ID' });
      }
      const doc = await getStudyResourcePdf(id);
      if (!doc || !doc.pdfContent) {
        return res.status(404).json({ error: 'Study resource PDF not found' });
      }
      const pdfBuffer = Buffer.from(doc.pdfContent, 'base64');
      const safeName = sanitizeFileName(doc.fileName, `resource-${id}.pdf`);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
      res.setHeader('Content-Length', String(pdfBuffer.length));
      res.send(pdfBuffer);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to stream resource PDF' });
    }
  });

  app.get('/api/platform-info', async (req, res) => {
    try {
      const typeParam = typeof req.query.type === 'string' ? req.query.type : undefined;
      const items = await listPlatformItems(typeParam);
      res.json({ items });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load platform items' });
    }
  });

  // =========================================================
  // Student Account & Dashboard Routes
  // =========================================================
  app.get('/api/student/dashboard', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const email = req.user?.email || '';
      const displayName = typeof req.user?.name === 'string' ? req.user.name : '';
      const data = await getUserDashboardData(uid, email, displayName);
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load dashboard' });
    }
  });

  app.put('/api/student/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const email = req.user?.email || '';
      const { fullName, educationStage, preferredStream, targetExam, stateName } = req.body || {};

      if (typeof fullName !== 'string' || fullName.trim().length < 2) {
        return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      }
      if (typeof educationStage !== 'string' || !educationStage.trim()) {
        return res.status(400).json({ error: 'Education stage is required.' });
      }

      const updated = await updateUserProfile(uid, email, {
        fullName: fullName.slice(0, 120),
        educationStage: educationStage.slice(0, 60),
        preferredStream: typeof preferredStream === 'string' ? preferredStream.slice(0, 80) : 'MPC',
        targetExam: typeof targetExam === 'string' ? targetExam.slice(0, 80) : 'JEE Main',
        stateName: typeof stateName === 'string' ? stateName.slice(0, 60) : 'Andhra Pradesh',
      });

      res.json({ user: updated });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update profile' });
    }
  });

  app.post('/api/student/bookmarks/toggle', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const email = req.user?.email || '';
      const { itemType, itemId, title, subtitle } = req.body || {};

      const allowedTypes = new Set([
        'course',
        'scholarship',
        'exam',
        'college',
        'paper',
        'resource',
        'syllabus',
        'quiz',
      ]);
      if (!allowedTypes.has(itemType) || typeof itemId !== 'string' || typeof title !== 'string') {
        return res.status(400).json({ error: 'Invalid bookmark payload.' });
      }

      const result = await toggleBookmark(uid, email, {
        itemType,
        itemId: itemId.slice(0, 100),
        title: title.slice(0, 160),
        subtitle: typeof subtitle === 'string' ? subtitle.slice(0, 200) : '',
      });
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to toggle bookmark' });
    }
  });

  app.delete('/api/student/bookmarks/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const bookmarkId = Number(req.params.id);
      if (!Number.isInteger(bookmarkId) || bookmarkId <= 0) {
        return res.status(400).json({ error: 'Invalid bookmark ID.' });
      }
      await deleteBookmarkById(uid, req.user?.email || '', bookmarkId);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete bookmark' });
    }
  });

  app.post('/api/student/goals', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const { title, examTag, dueDate } = req.body || {};
      if (typeof title !== 'string' || title.trim().length < 2) {
        return res.status(400).json({ error: 'Study task title must be at least 2 characters.' });
      }
      const goal = await createStudyGoal(uid, req.user?.email || '', {
        title: title.slice(0, 200),
        examTag: typeof examTag === 'string' ? examTag.slice(0, 60) : 'General',
        dueDate: typeof dueDate === 'string' ? dueDate.slice(0, 40) : '',
      });
      res.status(201).json({ goal });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to add study goal' });
    }
  });

  app.patch('/api/student/goals/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const goalId = Number(req.params.id);
      const { completed } = req.body || {};
      if (!Number.isInteger(goalId) || goalId <= 0 || typeof completed !== 'boolean') {
        return res.status(400).json({ error: 'Invalid goal update payload.' });
      }
      const goal = await updateStudyGoalStatus(uid, req.user?.email || '', goalId, completed);
      res.json({ goal });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update study goal' });
    }
  });

  app.delete('/api/student/goals/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const goalId = Number(req.params.id);
      if (!Number.isInteger(goalId) || goalId <= 0) {
        return res.status(400).json({ error: 'Invalid goal ID.' });
      }
      await deleteStudyGoalById(uid, req.user?.email || '', goalId);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete study goal' });
    }
  });

  app.post('/api/student/downloads', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const { paperId, paperTitle, examName } = req.body || {};
      if (typeof paperId !== 'string' || typeof paperTitle !== 'string' || typeof examName !== 'string') {
        return res.status(400).json({ error: 'Invalid paper download payload.' });
      }
      const download = await recordPaperDownload(uid, req.user?.email || '', {
        paperId: paperId.slice(0, 100),
        paperTitle: paperTitle.slice(0, 180),
        examName: examName.slice(0, 80),
      });
      res.status(201).json({ download });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to record paper download' });
    }
  });

  app.post('/api/student/quiz-attempts', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const {
        quizId,
        quizTitle,
        boardCode,
        classLevel,
        subjectName,
        score,
        totalQuestions,
        accuracyPercent,
        sourceType,
      } = req.body || {};

      if (
        typeof quizId !== 'string' ||
        typeof quizTitle !== 'string' ||
        !Number.isInteger(Number(score)) ||
        !Number.isInteger(Number(totalQuestions)) ||
        Number(totalQuestions) <= 0
      ) {
        return res.status(400).json({ error: 'Invalid quiz attempt payload.' });
      }

      const attempt = await recordQuizAttempt(uid, req.user?.email || '', {
        quizId: quizId.slice(0, 100),
        quizTitle: quizTitle.slice(0, 180),
        boardCode: typeof boardCode === 'string' ? boardCode.slice(0, 30) : 'CBSE',
        classLevel: typeof classLevel === 'string' ? classLevel.slice(0, 30) : '10th',
        subjectName: typeof subjectName === 'string' ? subjectName.slice(0, 80) : 'General',
        score: Number(score),
        totalQuestions: Number(totalQuestions),
        accuracyPercent: Number.isFinite(Number(accuracyPercent))
          ? Math.min(100, Math.max(0, Math.round(Number(accuracyPercent))))
          : Math.round((Number(score) / Number(totalQuestions)) * 100),
        sourceType: typeof sourceType === 'string' ? sourceType.slice(0, 60) : 'Board-Pattern Practice',
      });

      res.status(201).json({ attempt });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to record quiz attempt' });
    }
  });

  // =========================================================
  // Admin Dashboard Routes (Verified Admin Role Required)
  // =========================================================
  app.get('/api/admin/overview', requireAdmin, async (_req: AuthRequest, res) => {
    try {
      const overview = await getAdminOverviewStats();
      res.json(overview);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load admin overview' });
    }
  });

  app.post('/api/admin/papers', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const {
        title,
        boardCode,
        stateName,
        folderGroup,
        examName,
        classLevel,
        streamOrBranch,
        year,
        academicSession,
        paperType,
        paperCode,
        shiftOrSet,
        examDate,
        subjectFocus,
        medium,
        examType,
        totalQuestions,
        duration,
        fileName,
        pdfBase64,
        externalPdfUrl,
        answerKeyUrl,
        solutionsPdfUrl,
        sourceWebsite,
        sourceType,
      } = req.body || {};

      if (typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ error: 'Paper title must be at least 3 characters.' });
      }
      if (typeof examName !== 'string' || !examName.trim()) {
        return res.status(400).json({ error: 'Exam or Board name is required.' });
      }
      const allowedLevels = new Set(['10th', '11th', '12th', 'Diploma', 'Entrance']);
      if (typeof classLevel !== 'string' || !allowedLevels.has(classLevel)) {
        return res
          .status(400)
          .json({ error: 'Class level must be 10th, 11th, 12th, Diploma, or Entrance.' });
      }
      const allowedFolders = new Set([
        '10th SSC',
        'Intermediate',
        'Polytechnic',
        'CBSE',
        'ICSE',
        'ISC',
        'Entrance Exams',
      ]);
      const cleanFolderGroup =
        typeof folderGroup === 'string' && allowedFolders.has(folderGroup)
          ? folderGroup
          : classLevel === '10th'
            ? '10th SSC'
            : classLevel === '11th' || classLevel === '12th'
              ? 'Intermediate'
              : classLevel === 'Diploma'
                ? 'Polytechnic'
                : 'Entrance Exams';

      const cleanBoardCode = inferBoardCode(boardCode, cleanFolderGroup, examName);

      const parsedYear = Number(year);
      if (!Number.isInteger(parsedYear) || parsedYear < 2000 || parsedYear > 2030) {
        return res.status(400).json({ error: 'Year must be between 2000 and 2030.' });
      }

      const cleanExternalPdfUrl = sanitizeHttpUrl(externalPdfUrl);
      if (typeof externalPdfUrl === 'string' && externalPdfUrl.trim() && !cleanExternalPdfUrl) {
        return res.status(400).json({ error: 'Direct PDF URL must begin with https:// or http://' });
      }
      const cleanAnswerKeyUrl = sanitizeHttpUrl(answerKeyUrl);
      if (typeof answerKeyUrl === 'string' && answerKeyUrl.trim() && !cleanAnswerKeyUrl) {
        return res.status(400).json({ error: 'Answer Key URL must begin with https:// or http://' });
      }
      const cleanSolutionsPdfUrl = sanitizeHttpUrl(solutionsPdfUrl);
      if (typeof solutionsPdfUrl === 'string' && solutionsPdfUrl.trim() && !cleanSolutionsPdfUrl) {
        return res.status(400).json({ error: 'Solutions PDF URL must begin with https:// or http://' });
      }

      let pdfContent = '';
      let safeFileName = '';
      let fileSize = 'Verified External PDF';

      if (typeof pdfBase64 === 'string' && pdfBase64.trim()) {
        const validatedPdf = validateBase64Pdf(pdfBase64);
        pdfContent = validatedPdf.base64;
        safeFileName = sanitizeFileName(fileName, 'question-paper.pdf');
        fileSize = `${formatFileSize(validatedPdf.bytes)} PDF`;
      } else if (!cleanExternalPdfUrl) {
        return res
          .status(400)
          .json({ error: 'Provide either an uploaded PDF file or a verified direct PDF URL.' });
      }

      const allowedSourceTypes = new Set(['Official', 'Third-Party Archive', 'Admin Uploaded']);
      const cleanSourceType =
        typeof sourceType === 'string' && allowedSourceTypes.has(sourceType)
          ? sourceType
          : pdfContent
            ? 'Admin Uploaded'
            : 'Third-Party Archive';

      const paper = await createUploadedPaper({
        title: title.trim().slice(0, 180),
        boardCode: cleanBoardCode,
        stateName:
          typeof stateName === 'string' && stateName.trim()
            ? stateName.trim().slice(0, 60)
            : cleanBoardCode === 'AP_BOARD'
              ? 'Andhra Pradesh'
              : 'All India',
        folderGroup: cleanFolderGroup,
        examName: examName.trim().slice(0, 80),
        classLevel,
        streamOrBranch:
          typeof streamOrBranch === 'string' && streamOrBranch.trim()
            ? streamOrBranch.trim().slice(0, 60)
            : 'General',
        year: parsedYear,
        academicSession:
          typeof academicSession === 'string' && academicSession.trim()
            ? academicSession.trim().slice(0, 20)
            : `${parsedYear - 1}-${String(parsedYear).slice(-2)}`,
        paperType:
          typeof paperType === 'string' && paperType.trim()
            ? paperType.trim().slice(0, 40)
            : 'Previous Year Paper',
        paperCode: typeof paperCode === 'string' ? paperCode.trim().slice(0, 50) : '',
        shiftOrSet: typeof shiftOrSet === 'string' ? shiftOrSet.trim().slice(0, 80) : 'Official Set',
        examDate: typeof examDate === 'string' ? examDate.trim().slice(0, 60) : '',
        subjectFocus:
          typeof subjectFocus === 'string' && subjectFocus.trim()
            ? subjectFocus.trim().slice(0, 140)
            : 'All Subjects',
        medium:
          typeof medium === 'string' && medium.trim() ? medium.trim().slice(0, 50) : 'English',
        examType:
          typeof examType === 'string' && examType.trim()
            ? examType.trim().slice(0, 60)
            : 'Board Examination',
        totalQuestions: Number.isInteger(Number(totalQuestions)) ? Number(totalQuestions) : 75,
        duration: typeof duration === 'string' && duration.trim() ? duration.trim().slice(0, 40) : '3 Hours',
        fileName: safeFileName,
        fileSize,
        pdfContent,
        externalPdfUrl: cleanExternalPdfUrl,
        answerKeyUrl: cleanAnswerKeyUrl,
        solutionsPdfUrl: cleanSolutionsPdfUrl,
        sourceWebsite:
          typeof sourceWebsite === 'string' && sourceWebsite.trim()
            ? sourceWebsite.trim().slice(0, 140)
            : pdfContent
              ? 'StudentPath Cloud SQL'
              : 'External Archive',
        sourceType: cleanSourceType,
        uploadedByEmail: req.user?.email || 'admin',
      });

      res.status(201).json({ paper });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to upload question paper' });
    }
  });

  app.put('/api/admin/papers/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid paper ID.' });
      }
      const {
        title,
        boardCode,
        stateName,
        folderGroup,
        examName,
        classLevel,
        streamOrBranch,
        year,
        academicSession,
        paperType,
        paperCode,
        shiftOrSet,
        examDate,
        subjectFocus,
        medium,
        examType,
        totalQuestions,
        duration,
        externalPdfUrl,
        answerKeyUrl,
        solutionsPdfUrl,
        sourceWebsite,
        sourceType,
      } = req.body || {};

      if (typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ error: 'Paper title must be at least 3 characters.' });
      }

      const cleanExternal = sanitizeHttpUrl(externalPdfUrl);
      if (typeof externalPdfUrl === 'string' && externalPdfUrl.trim() && !cleanExternal) {
        return res.status(400).json({ error: 'Direct PDF URL must begin with https:// or http://' });
      }
      const cleanAnswerKey = sanitizeHttpUrl(answerKeyUrl);
      if (typeof answerKeyUrl === 'string' && answerKeyUrl.trim() && !cleanAnswerKey) {
        return res.status(400).json({ error: 'Answer Key URL must begin with https:// or http://' });
      }
      const cleanSolutions = sanitizeHttpUrl(solutionsPdfUrl);
      if (typeof solutionsPdfUrl === 'string' && solutionsPdfUrl.trim() && !cleanSolutions) {
        return res.status(400).json({ error: 'Solutions PDF URL must begin with https:// or http://' });
      }

      const parsedYear = Number(year);
      const updated = await updateUploadedPaper(id, {
        title: title.trim().slice(0, 180),
        ...(typeof boardCode === 'string' && boardCode ? { boardCode: boardCode.slice(0, 30) } : {}),
        ...(typeof stateName === 'string' && stateName ? { stateName: stateName.slice(0, 60) } : {}),
        ...(typeof folderGroup === 'string' && folderGroup ? { folderGroup: folderGroup.slice(0, 40) } : {}),
        ...(typeof examName === 'string' && examName ? { examName: examName.slice(0, 80) } : {}),
        ...(typeof classLevel === 'string' && classLevel ? { classLevel: classLevel.slice(0, 30) } : {}),
        ...(typeof streamOrBranch === 'string' ? { streamOrBranch: streamOrBranch.slice(0, 60) } : {}),
        ...(Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= 2030 ? { year: parsedYear } : {}),
        ...(typeof academicSession === 'string' ? { academicSession: academicSession.slice(0, 20) } : {}),
        ...(typeof paperType === 'string' ? { paperType: paperType.slice(0, 40) } : {}),
        ...(typeof paperCode === 'string' ? { paperCode: paperCode.slice(0, 50) } : {}),
        ...(typeof shiftOrSet === 'string' ? { shiftOrSet: shiftOrSet.slice(0, 80) } : {}),
        ...(typeof examDate === 'string' ? { examDate: examDate.trim().slice(0, 60) } : {}),
        ...(typeof subjectFocus === 'string' ? { subjectFocus: subjectFocus.slice(0, 140) } : {}),
        ...(typeof medium === 'string' ? { medium: medium.slice(0, 50) } : {}),
        ...(typeof examType === 'string' ? { examType: examType.slice(0, 60) } : {}),
        ...(Number.isInteger(Number(totalQuestions)) ? { totalQuestions: Number(totalQuestions) } : {}),
        ...(typeof duration === 'string' ? { duration: duration.slice(0, 40) } : {}),
        ...(typeof externalPdfUrl === 'string' ? { externalPdfUrl: cleanExternal } : {}),
        ...(typeof answerKeyUrl === 'string' ? { answerKeyUrl: cleanAnswerKey } : {}),
        ...(typeof solutionsPdfUrl === 'string' ? { solutionsPdfUrl: cleanSolutions } : {}),
        ...(typeof sourceWebsite === 'string' ? { sourceWebsite: sourceWebsite.slice(0, 140) } : {}),
        ...(typeof sourceType === 'string' ? { sourceType: sourceType.slice(0, 40) } : {}),
      });

      if (!updated) return res.status(404).json({ error: 'Paper not found.' });
      res.json({ paper: updated });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update paper' });
    }
  });

  app.delete('/api/admin/papers/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid paper ID.' });
      }
      const ok = await deleteUploadedPaper(id);
      if (!ok) return res.status(404).json({ error: 'Paper not found.' });
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete paper' });
    }
  });

  app.post('/api/admin/resources', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const {
        title,
        boardCode,
        category,
        classLevel,
        streamName,
        subject,
        language,
        academicSession,
        description,
        externalUrl,
        fileName,
        pdfBase64,
      } = req.body || {};

      if (typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ error: 'Resource title must be at least 3 characters.' });
      }
      if (typeof description !== 'string' || description.trim().length < 5) {
        return res.status(400).json({ error: 'Please include a short description for students.' });
      }

      const cleanUrl = sanitizeHttpUrl(externalUrl);
      if (typeof externalUrl === 'string' && externalUrl.trim() && !cleanUrl) {
        return res.status(400).json({ error: 'External URL must begin with https:// or http://' });
      }

      let finalPdfBase64 = '';
      let finalFileName = '';
      let finalFileSize = '';
      if (typeof pdfBase64 === 'string' && pdfBase64.trim()) {
        const validatedPdf = validateBase64Pdf(pdfBase64);
        finalPdfBase64 = validatedPdf.base64;
        finalFileName = sanitizeFileName(fileName, 'study-resource.pdf');
        finalFileSize = `${formatFileSize(validatedPdf.bytes)} PDF`;
      }

      const resource = await createStudyResource({
        title: title.trim().slice(0, 180),
        boardCode: typeof boardCode === 'string' && boardCode.trim() ? boardCode.trim().slice(0, 30) : 'ALL',
        category: typeof category === 'string' && category.trim() ? category.trim().slice(0, 50) : 'Notes',
        classLevel:
          typeof classLevel === 'string' && classLevel.trim() ? classLevel.trim().slice(0, 40) : '12th',
        streamName:
          typeof streamName === 'string' && streamName.trim() ? streamName.trim().slice(0, 60) : 'General',
        subject: typeof subject === 'string' && subject.trim() ? subject.trim().slice(0, 80) : 'General',
        language: typeof language === 'string' && language.trim() ? language.trim().slice(0, 40) : 'English',
        academicSession:
          typeof academicSession === 'string' && academicSession.trim()
            ? academicSession.trim().slice(0, 20)
            : '2025-26',
        description: description.trim().slice(0, 1000),
        externalUrl: cleanUrl,
        fileName: finalFileName,
        fileSize: finalFileSize,
        pdfContent: finalPdfBase64,
        createdByEmail: req.user?.email || 'admin',
      });

      res.status(201).json({ resource });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to publish study resource' });
    }
  });

  app.put('/api/admin/resources/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid resource ID.' });
      }
      const {
        title,
        boardCode,
        category,
        classLevel,
        streamName,
        subject,
        language,
        academicSession,
        description,
        externalUrl,
      } = req.body || {};

      if (typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ error: 'Resource title must be at least 3 characters.' });
      }
      const cleanUrl = sanitizeHttpUrl(externalUrl);
      if (typeof externalUrl === 'string' && externalUrl.trim() && !cleanUrl) {
        return res.status(400).json({ error: 'External URL must begin with https:// or http://' });
      }

      const updated = await updateStudyResource(id, {
        title: title.trim().slice(0, 180),
        ...(typeof boardCode === 'string' ? { boardCode: boardCode.slice(0, 30) } : {}),
        ...(typeof category === 'string' ? { category: category.slice(0, 50) } : {}),
        ...(typeof classLevel === 'string' ? { classLevel: classLevel.slice(0, 40) } : {}),
        ...(typeof streamName === 'string' ? { streamName: streamName.slice(0, 60) } : {}),
        ...(typeof subject === 'string' ? { subject: subject.slice(0, 80) } : {}),
        ...(typeof language === 'string' ? { language: language.slice(0, 40) } : {}),
        ...(typeof academicSession === 'string' ? { academicSession: academicSession.slice(0, 20) } : {}),
        ...(typeof description === 'string' ? { description: description.trim().slice(0, 1000) } : {}),
        ...(typeof externalUrl === 'string' ? { externalUrl: cleanUrl } : {}),
      });

      if (!updated) return res.status(404).json({ error: 'Study resource not found.' });
      res.json({ resource: updated });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update study resource' });
    }
  });

  app.delete('/api/admin/resources/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid resource ID.' });
      }
      const ok = await deleteStudyResource(id);
      if (!ok) return res.status(404).json({ error: 'Resource not found.' });
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete study resource' });
    }
  });

  // =========================================================
  // Admin Syllabus CRUD Routes
  // =========================================================
  app.post('/api/admin/syllabus', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const {
        boardCode,
        classLevel,
        streamName,
        subjectName,
        subjectCode,
        academicSession,
        revisionYear,
        chapters,
        practicalSyllabus,
        curriculumPdfUrl,
        officialWebsite,
      } = req.body || {};

      if (typeof subjectName !== 'string' || subjectName.trim().length < 2) {
        return res.status(400).json({ error: 'Subject name is required.' });
      }
      const cleanPdfUrl = sanitizeHttpUrl(curriculumPdfUrl);
      if (typeof curriculumPdfUrl === 'string' && curriculumPdfUrl.trim() && !cleanPdfUrl) {
        return res.status(400).json({ error: 'Curriculum PDF URL must start with https:// or http://' });
      }
      const cleanOfficialUrl = sanitizeHttpUrl(officialWebsite);
      if (typeof officialWebsite === 'string' && officialWebsite.trim() && !cleanOfficialUrl) {
        return res.status(400).json({ error: 'Official Website URL must start with https:// or http://' });
      }

      const chaptersArray = Array.isArray(chapters) ? chapters : [];
      const created = await createSyllabusEntry({
        boardCode: typeof boardCode === 'string' && boardCode ? boardCode.slice(0, 30) : 'CBSE',
        classLevel: typeof classLevel === 'string' && classLevel ? classLevel.slice(0, 30) : '10th',
        streamName: typeof streamName === 'string' && streamName ? streamName.slice(0, 60) : 'General',
        subjectName: subjectName.trim().slice(0, 120),
        subjectCode: typeof subjectCode === 'string' ? subjectCode.trim().slice(0, 30) : '',
        academicSession: typeof academicSession === 'string' && academicSession ? academicSession.slice(0, 20) : '2025-26',
        revisionYear: Number.isInteger(Number(revisionYear)) ? Number(revisionYear) : 2025,
        chaptersJson: JSON.stringify(chaptersArray),
        practicalSyllabus: typeof practicalSyllabus === 'string' ? practicalSyllabus.trim().slice(0, 1000) : '',
        curriculumPdfUrl: cleanPdfUrl,
        officialWebsite: cleanOfficialUrl || 'https://cbseacademic.nic.in/',
        createdByEmail: req.user?.email || 'admin',
      });

      res.status(201).json({ syllabus: created });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to publish syllabus entry' });
    }
  });

  app.put('/api/admin/syllabus/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid syllabus ID.' });
      }
      const {
        boardCode,
        classLevel,
        streamName,
        subjectName,
        subjectCode,
        academicSession,
        revisionYear,
        chapters,
        practicalSyllabus,
        curriculumPdfUrl,
        officialWebsite,
      } = req.body || {};

      const cleanPdfUrl = sanitizeHttpUrl(curriculumPdfUrl);
      if (typeof curriculumPdfUrl === 'string' && curriculumPdfUrl.trim() && !cleanPdfUrl) {
        return res.status(400).json({ error: 'Curriculum PDF URL must start with https:// or http://' });
      }
      const cleanOfficialUrl = sanitizeHttpUrl(officialWebsite);
      if (typeof officialWebsite === 'string' && officialWebsite.trim() && !cleanOfficialUrl) {
        return res.status(400).json({ error: 'Official Website URL must start with https:// or http://' });
      }

      const updated = await updateSyllabusEntry(id, {
        ...(typeof boardCode === 'string' ? { boardCode: boardCode.slice(0, 30) } : {}),
        ...(typeof classLevel === 'string' ? { classLevel: classLevel.slice(0, 30) } : {}),
        ...(typeof streamName === 'string' ? { streamName: streamName.slice(0, 60) } : {}),
        ...(typeof subjectName === 'string' && subjectName.trim()
          ? { subjectName: subjectName.trim().slice(0, 120) }
          : {}),
        ...(typeof subjectCode === 'string' ? { subjectCode: subjectCode.trim().slice(0, 30) } : {}),
        ...(typeof academicSession === 'string' ? { academicSession: academicSession.slice(0, 20) } : {}),
        ...(Number.isInteger(Number(revisionYear)) ? { revisionYear: Number(revisionYear) } : {}),
        ...(Array.isArray(chapters) ? { chaptersJson: JSON.stringify(chapters) } : {}),
        ...(typeof practicalSyllabus === 'string'
          ? { practicalSyllabus: practicalSyllabus.trim().slice(0, 1000) }
          : {}),
        ...(typeof curriculumPdfUrl === 'string' ? { curriculumPdfUrl: cleanPdfUrl } : {}),
        ...(typeof officialWebsite === 'string' ? { officialWebsite: cleanOfficialUrl } : {}),
      });

      if (!updated) return res.status(404).json({ error: 'Syllabus entry not found.' });
      res.json({ syllabus: updated });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update syllabus entry' });
    }
  });

  app.delete('/api/admin/syllabus/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid syllabus ID.' });
      }
      const ok = await deleteSyllabusEntry(id);
      if (!ok) return res.status(404).json({ error: 'Syllabus entry not found.' });
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete syllabus entry' });
    }
  });

  // =========================================================
  // Admin Quizzes CRUD Routes
  // =========================================================
  app.post('/api/admin/quizzes', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const {
        boardCode,
        classLevel,
        streamName,
        subjectName,
        chapterName,
        title,
        description,
        difficulty,
        durationMinutes,
        questions,
      } = req.body || {};

      if (typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ error: 'Quiz title must be at least 3 characters.' });
      }
      if (!Array.isArray(questions) || questions.length === 0) {
        return res.status(400).json({ error: 'Include at least 1 valid MCQ question.' });
      }

      const created = await createCustomQuiz({
        boardCode: typeof boardCode === 'string' && boardCode ? boardCode.slice(0, 30) : 'CBSE',
        classLevel: typeof classLevel === 'string' && classLevel ? classLevel.slice(0, 30) : '10th',
        streamName: typeof streamName === 'string' && streamName ? streamName.slice(0, 60) : 'General',
        subjectName: typeof subjectName === 'string' && subjectName ? subjectName.slice(0, 80) : 'Mathematics',
        chapterName: typeof chapterName === 'string' && chapterName ? chapterName.slice(0, 120) : 'Full Syllabus',
        title: title.trim().slice(0, 180),
        description: typeof description === 'string' ? description.trim().slice(0, 500) : '',
        sourceType: 'Admin Curated',
        difficulty: typeof difficulty === 'string' ? difficulty.slice(0, 30) : 'Standard',
        durationMinutes: Math.max(5, Math.min(180, Number(durationMinutes) || 15)),
        questionsJson: JSON.stringify(questions),
        createdByEmail: req.user?.email || 'admin',
      });

      res.status(201).json({ quiz: created });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to publish quiz' });
    }
  });

  app.put('/api/admin/quizzes/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid quiz ID.' });
      }
      const {
        boardCode,
        classLevel,
        streamName,
        subjectName,
        chapterName,
        title,
        description,
        difficulty,
        durationMinutes,
        questions,
      } = req.body || {};

      const updated = await updateCustomQuiz(id, {
        ...(typeof boardCode === 'string' ? { boardCode: boardCode.slice(0, 30) } : {}),
        ...(typeof classLevel === 'string' ? { classLevel: classLevel.slice(0, 30) } : {}),
        ...(typeof streamName === 'string' ? { streamName: streamName.slice(0, 60) } : {}),
        ...(typeof subjectName === 'string' ? { subjectName: subjectName.slice(0, 80) } : {}),
        ...(typeof chapterName === 'string' ? { chapterName: chapterName.slice(0, 120) } : {}),
        ...(typeof title === 'string' && title.trim() ? { title: title.trim().slice(0, 180) } : {}),
        ...(typeof description === 'string' ? { description: description.trim().slice(0, 500) } : {}),
        ...(typeof difficulty === 'string' ? { difficulty: difficulty.slice(0, 30) } : {}),
        ...(Number.isInteger(Number(durationMinutes))
          ? { durationMinutes: Math.max(5, Math.min(180, Number(durationMinutes))) }
          : {}),
        ...(Array.isArray(questions) && questions.length > 0
          ? { questionsJson: JSON.stringify(questions) }
          : {}),
      });

      if (!updated) return res.status(404).json({ error: 'Quiz not found.' });
      res.json({ quiz: updated });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update quiz' });
    }
  });

  app.delete('/api/admin/quizzes/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid quiz ID.' });
      }
      const ok = await deleteCustomQuiz(id);
      if (!ok) return res.status(404).json({ error: 'Quiz not found.' });
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete quiz' });
    }
  });

  app.post('/api/admin/platform-info', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const {
        itemType,
        title,
        subtitle,
        category,
        locationOrProvider,
        highlightMetric,
        eligibilityOrCourses,
        officialUrl,
      } = req.body || {};

      const allowedTypes = new Set(['scholarship', 'college', 'announcement']);
      if (!allowedTypes.has(itemType) || typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ error: 'Valid item type and title are required.' });
      }

      const cleanUrl = sanitizeHttpUrl(officialUrl);
      if (typeof officialUrl === 'string' && officialUrl.trim() && !cleanUrl) {
        return res.status(400).json({ error: 'Official link must start with https:// or http://' });
      }

      const item = await createPlatformItem({
        itemType,
        title: title.trim().slice(0, 180),
        subtitle: typeof subtitle === 'string' ? subtitle.trim().slice(0, 200) : '',
        category: typeof category === 'string' ? category.trim().slice(0, 80) : '',
        locationOrProvider:
          typeof locationOrProvider === 'string' ? locationOrProvider.trim().slice(0, 140) : '',
        highlightMetric:
          typeof highlightMetric === 'string' ? highlightMetric.trim().slice(0, 140) : '',
        eligibilityOrCourses:
          typeof eligibilityOrCourses === 'string' ? eligibilityOrCourses.trim().slice(0, 500) : '',
        officialUrl: cleanUrl,
        createdByEmail: req.user?.email || 'admin',
      });

      res.status(201).json({ item });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to publish platform item' });
    }
  });

  app.delete('/api/admin/platform-info/:id', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid item ID.' });
      }
      const ok = await deletePlatformItem(id);
      if (!ok) return res.status(404).json({ error: 'Platform item not found.' });
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete platform item' });
    }
  });

  app.patch('/api/admin/users/:id/role', requireAdmin, async (req: AuthRequest, res) => {
    try {
      const targetUserId = Number(req.params.id);
      const { role } = req.body || {};
      if (!Number.isInteger(targetUserId) || targetUserId <= 0 || (role !== 'student' && role !== 'admin')) {
        return res.status(400).json({ error: 'Invalid user ID or role.' });
      }

      const overview = await getAdminOverviewStats();
      const target = overview.users.find((u) => u.id === targetUserId);
      if (!target) {
        return res.status(404).json({ error: 'User not found.' });
      }
      if (isPrimaryAdminEmail(target.email) && role !== 'admin') {
        return res.status(400).json({ error: 'Primary platform administrator role cannot be revoked.' });
      }

      const updated = await updateUserRole(targetUserId, role);
      res.json({ user: updated });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to update user role' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
