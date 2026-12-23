import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { getGeminiClient } from './src/lib/gemini.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import {
  addEvidenceRecord,
  deleteEvidenceRecord,
  deleteWorkerById,
  ensureRplSeeded,
  getAdminAnalytics,
  getStandardByOccupation,
  getWorkerById,
  issueCertificate,
  listCertificates,
  listStandards,
  listWorkers,
  recommendCertificate,
  recordAssessorDecision,
  revokeCertificate,
  saveWorkerRecord,
  upsertStandard,
  verifyCertificateByNumber,
} from './src/db/rpl.ts';
import {
  INITIAL_STANDARDS,
  NON_TECHNICAL_OCCUPATIONS,
  TECHNICAL_OCCUPATIONS,
  findStandardForOccupation,
  getOccupationCategory,
  runLocalDemoAnalysis,
} from './src/data/skillproCatalog.ts';
import type {
  AiAnalysisResult,
  AssessmentStatus,
  QualificationStandard,
  WorkerLanguage,
  WorkerRecord,
} from './src/types/rpl.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const aiRateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkAiRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowMs = 60_000;
  const maxRequests = 40;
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

async function resolveActor(req: express.Request): Promise<{ email: string; uid: string; role: string }> {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split('Bearer ')[1];
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      return {
        email: decoded.email || 'verified-user',
        uid: decoded.uid,
        role: 'verified',
      };
    } catch {
      // ignore invalid optional token
    }
  }
  const roleHeader = typeof req.headers['x-skillpro-role'] === 'string' ? req.headers['x-skillpro-role'] : 'worker';
  const safeRole = ['worker', 'assessor', 'admin'].includes(roleHeader) ? roleHeader : 'worker';
  return {
    email:
      safeRole === 'admin'
        ? 'admin-demo@skillpro.gov.in'
        : safeRole === 'assessor'
          ? 'assessor-demo@skillpro.gov.in'
          : 'worker-self@skillpro.local',
    uid: '',
    role: safeRole,
  };
}

function languageName(lang: WorkerLanguage): string {
  if (lang === 'te') return 'Telugu';
  if (lang === 'hi') return 'Hindi';
  return 'English';
}

function parseDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const match = /^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/.exec(dataUrl.trim());
  if (!match) return null;
  const mime = match[1].toLowerCase();
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
  if (!allowed.includes(mime)) return null;
  return { mimeType: mime === 'image/jpg' ? 'image/jpeg' : mime, data: match[2] };
}

function localVoiceExtract(text: string, fallbackLang: WorkerLanguage) {
  const lower = text.toLowerCase();
  const allOccs = [...TECHNICAL_OCCUPATIONS, ...NON_TECHNICAL_OCCUPATIONS];

  // Match direct or colloquial keywords in English / transliterated Hindi / Telugu
  const synonymMap: Record<string, string[]> = {
    Electrician: ['electric', 'wiring', 'wire', 'switch', 'fan', 'mcb', 'bijli', 'current', 'వైర్', 'ఫ్యాన్', 'కరెంట్', 'बिजली', 'तार', 'पंखा'],
    Plumber: ['plumb', 'pipe', 'tap', 'leak', 'bathroom', 'water', 'nal', 'ప్లంబర్', 'పైప్', 'నీళ్లు', 'प्लंबर', 'पाइप', 'नल'],
    Carpenter: ['carpent', 'wood', 'furniture', 'door', 'table', 'chair', 'lakdi', 'వడ్రంగి', 'చెక్క', 'బల్ల', 'बढ़ई', 'लकड़ी', 'दरवाजा'],
    Mechanic: ['mechanic', 'bike', 'car', 'engine', 'garage', 'tyre', 'vehicle', 'auto', 'మెకానిక్', 'బైక్', 'కారు', 'मैकेनिक', 'गाड़ी', 'बाइक'],
    Welder: ['weld', 'grill', 'gate', 'iron', 'steel', 'metal', 'వెల్డింగ్', 'ఇనుము', 'वेल्डिंग', 'लोहा'],
    'Computer technician': ['computer', 'laptop', 'printer', 'wifi', 'windows', 'hardware', 'pc', 'కంప్యూటర్', 'ల్యాప్‌టాప్', 'कंप्यूटर', 'लैपटॉप'],
    'Machine operator': ['machine', 'operator', 'factory', 'cnc', 'lathe', 'మెషిన్', 'ఫ్యాక్టరీ', 'मशीन', 'फैक्ट्री'],
    'Construction worker': ['construct', 'mason', 'brick', 'cement', 'plaster', 'tile', 'building', 'మేస్త్రీ', 'ఇటుక', 'సిమెంట్', 'राजमिस्त्री', 'ईंट', 'सीमेंट'],
    Tailor: ['tailor', 'stitch', 'sew', 'shirt', 'pant', 'blouse', 'dress', 'cloth', 'silai', 'టైలర్', 'కుట్ట', 'బట్టలు', 'दर्जी', 'सिलाई', 'कपड़े'],
    Cook: ['cook', 'food', 'kitchen', 'curry', 'meal', 'cater', 'khana', 'tiffin', 'వంట', 'టిఫిన్', 'ఆహారం', 'खाना', 'रसोई', 'कुक'],
    Farmer: ['farm', 'crop', 'soil', 'irrigat', 'paddy', 'rice', 'wheat', 'kisan', 'kheti', 'రైతు', 'వ్యవసాయ', 'పంట', 'किसान', 'खेती', 'फसल'],
    Driver: ['drive', 'driver', 'taxi', 'cab', 'truck', 'van', 'bus', 'auto', 'gadi', 'డ్రైవర్', 'ఆటో', 'కారు', 'ड्राइवर', 'गाड़ी', 'चलाता'],
    'Housekeeping worker': ['housekeep', 'clean', 'mop', 'sweep', 'maid', 'hotel', 'washroom', 'safai', 'శుభ్రం', 'ఇల్లు', 'सफाई', 'झाड़ू'],
    Beautician: ['beauty', 'beautician', 'salon', 'parlour', 'parlor', 'facial', 'hair', 'makeup', 'wax', 'thread', 'బ్యూటీ', 'సెలూన్', 'ब्यूटी', 'सैलून'],
    'Sales worker': ['sales', 'shop', 'store', 'sell', 'retail', 'billing', 'customer', 'dukan', 'దుకాణం', 'అమ్మకాలు', 'दुकान', 'सेल्स'],
    'Care worker': ['care', 'elder', 'patient', 'baby', 'child', 'nurse', 'old', 'సంరక్షణ', 'వృద్ధ', 'देखभाल', 'बुजुर्ग', 'मरीज'],
    'Office assistant': ['office', 'typing', 'excel', 'file', 'reception', 'clerk', 'data entry', 'ఆఫీస్', 'టైపింగ్', 'ऑफिस', 'टाइपिंग'],
  };

  let matchedOccupation = '';
  for (const occ of allOccs) {
    if (lower.includes(occ.toLowerCase())) {
      matchedOccupation = occ;
      break;
    }
    const keys = synonymMap[occ] || [];
    if (keys.some((k) => lower.includes(k))) {
      matchedOccupation = occ;
      break;
    }
  }

  // Extract years of experience (digits or English number words)
  let years = 0;
  const digitMatch = /(\d{1,2})\s*(year|yr|years|yrs|saal|సంవత్సర|साल|वर्ष)/i.exec(text);
  if (digitMatch) {
    years = Math.min(50, Math.max(1, parseInt(digitMatch[1], 10)));
  } else {
    const wordMap: Record<string, number> = {
      one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
      eleven: 11, twelve: 12, fifteen: 15, twenty: 20,
      ek: 1, do: 2, teen: 3, char: 4, paanch: 5, panch: 5, chhe: 6, saat: 7, aath: 8, das: 10,
      एक: 1, दो: 2, तीन: 3, चार: 4, पाँच: 5, पांच: 5, छह: 6, सात: 7, आठ: 8, दस: 10,
      ఒక: 1, రెండు: 2, మూడు: 3, నాలుగు: 4, ఐదు: 5, ఆరు: 6, ఏడు: 7, ఎనిమిది: 8, పది: 10,
    };
    for (const [word, val] of Object.entries(wordMap)) {
      const rx = new RegExp(`\\b${word}\\b|${word}`, 'i');
      if (rx.test(lower)) {
        years = val;
        break;
      }
    }
  }

  const nameMatch = /(?:my name is|i am called|name is|मेरा नाम|నా పేరు)\s+([A-Za-z\u0900-\u097F\u0C00-\u0C7F]+(?:\s+[A-Za-z\u0900-\u097F\u0C00-\u0C7F]+)?)/i.exec(text);
  const candidateName = nameMatch ? nameMatch[1].trim() : '';

  const occFinal = matchedOccupation || 'General worker';
  const category = getOccupationCategory(occFinal);

  return {
    mode: 'demo_fallback' as const,
    notice: 'Demonstration Mode: Used offline voice keyword matching because live AI was unavailable.',
    candidateName,
    occupation: occFinal,
    category,
    yearsExperience: years || 2,
    language: fallbackLang,
    skillsDetected: text
      .split(/[,.;]|and|और|మరియు/i)
      .map((s) => s.trim())
      .filter((s) => s.length > 3 && s.length < 60)
      .slice(0, 4),
    simpleReply:
      fallbackLang === 'te'
        ? `ధన్యవాదాలు! మీరు ${occFinal} పనిలో ${years || 2} సంవత్సరాల అనుభవం కలిగి ఉన్నారని నమోదు చేశాము.`
        : fallbackLang === 'hi'
          ? `धन्यवाद! हमने समझा कि आप ${occFinal} का काम ${years || 2} साल से कर रहे हैं।`
          : `Thank you! I understood you have ${years || 2} year(s) of experience as a ${occFinal}.`,
  };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '15mb' }));

  // Ensure initial standards & realistic sample records exist in PostgreSQL
  ensureRplSeeded().catch((err) => {
    console.error('Initial RPL seed error (will retry on request):', err?.message || err);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', app: 'SKILLPRO AI', aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
  });

  // =========================================================
  // Standards (NSQF Qualification Packs)
  // =========================================================
  app.get('/api/rpl/standards', async (_req, res) => {
    try {
      const standards = await listStandards();
      res.json({ standards });
    } catch (err: any) {
      console.error('GET /api/rpl/standards error:', err);
      res.status(500).json({ error: 'Unable to load NSQF standards.', fallbackStandards: INITIAL_STANDARDS });
    }
  });

  app.put('/api/rpl/standards/:code', async (req, res) => {
    try {
      const actor = await resolveActor(req);
      const body = req.body as QualificationStandard;
      if (!body || !body.occupation || !body.title || !body.nsqfLevel) {
        return res.status(400).json({ error: 'Occupation, title, and NSQF level are required.' });
      }
      const saved = await upsertStandard({ ...body, code: req.params.code || body.code }, actor.email);
      res.json({ standard: saved });
    } catch (err: any) {
      console.error('PUT /api/rpl/standards error:', err);
      res.status(500).json({ error: err?.message || 'Unable to save NSQF standard.' });
    }
  });

  // =========================================================
  // Workers & Evidence
  // =========================================================
  app.get('/api/rpl/workers', async (_req, res) => {
    try {
      const workers = await listWorkers();
      res.json({ workers });
    } catch (err: any) {
      console.error('GET /api/rpl/workers error:', err);
      res.status(500).json({ error: 'Unable to load worker records.' });
    }
  });

  app.get('/api/rpl/workers/:id', async (req, res) => {
    try {
      const worker = await getWorkerById(req.params.id);
      if (!worker) return res.status(404).json({ error: 'Worker record not found.' });
      res.json({ worker });
    } catch (err: any) {
      console.error('GET /api/rpl/workers/:id error:', err);
      res.status(500).json({ error: 'Unable to load worker record.' });
    }
  });

  app.post('/api/rpl/workers', async (req, res) => {
    try {
      const actor = await resolveActor(req);
      const payload = req.body as WorkerRecord;
      if (!payload || !payload.candidateName || !payload.occupation) {
        return res.status(400).json({ error: 'Please provide your name and occupation.' });
      }
      const id = payload.id || `RPL-${payload.occupation.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`;
      const saved = await saveWorkerRecord(
        {
          ...payload,
          id,
          ownerUid: actor.uid || payload.ownerUid || '',
          category: payload.category || getOccupationCategory(payload.occupation),
        },
        actor.email
      );
      res.status(201).json({ worker: saved });
    } catch (err: any) {
      console.error('POST /api/rpl/workers error:', err);
      res.status(500).json({ error: 'Unable to save worker profile.' });
    }
  });

  app.put('/api/rpl/workers/:id', async (req, res) => {
    try {
      const actor = await resolveActor(req);
      const payload = req.body as WorkerRecord;
      const saved = await saveWorkerRecord({ ...payload, id: req.params.id }, actor.email);
      res.json({ worker: saved });
    } catch (err: any) {
      console.error('PUT /api/rpl/workers/:id error:', err);
      res.status(500).json({ error: 'Unable to update worker profile.' });
    }
  });

  app.delete('/api/rpl/workers/:id', async (req, res) => {
    try {
      const actor = await resolveActor(req);
      await deleteWorkerById(req.params.id, actor.email);
      res.json({ ok: true });
    } catch (err: any) {
      console.error('DELETE /api/rpl/workers/:id error:', err);
      res.status(500).json({ error: 'Unable to delete worker record.' });
    }
  });

  app.post('/api/rpl/workers/:id/evidence', async (req, res) => {
    try {
      const worker = await getWorkerById(req.params.id);
      if (!worker) return res.status(404).json({ error: 'Worker record not found.' });
      const { id, criterionCode, label, type, fileName, mimeType, fileSizeBytes, dataUrl, note, aiObservation, capturedAt } = req.body || {};
      if (!label || !fileName) {
        return res.status(400).json({ error: 'Evidence title and file name are required.' });
      }
      const evidence = await addEvidenceRecord(req.params.id, {
        id: id || `ev-${Date.now()}`,
        criterionCode: criterionCode || 'GENERAL',
        label: String(label),
        type: type || 'photo',
        fileName: String(fileName),
        mimeType: mimeType || '',
        fileSizeBytes: Number(fileSizeBytes) || 0,
        dataUrl: typeof dataUrl === 'string' ? dataUrl : '',
        note: typeof note === 'string' ? note : '',
        aiObservation: typeof aiObservation === 'string' ? aiObservation : '',
        capturedAt: capturedAt || new Date().toLocaleDateString('en-IN'),
      });
      res.status(201).json({ evidence });
    } catch (err: any) {
      console.error('POST /api/rpl/workers/:id/evidence error:', err);
      res.status(500).json({ error: 'Unable to save evidence item.' });
    }
  });

  app.delete('/api/rpl/workers/:id/evidence/:evidenceDbId', async (req, res) => {
    try {
      const dbId = Number(req.params.evidenceDbId);
      if (!Number.isInteger(dbId) || dbId <= 0) {
        return res.status(400).json({ error: 'Invalid evidence ID.' });
      }
      await deleteEvidenceRecord(req.params.id, dbId);
      res.json({ ok: true });
    } catch (err: any) {
      console.error('DELETE evidence error:', err);
      res.status(500).json({ error: 'Unable to remove evidence.' });
    }
  });

  // =========================================================
  // Human Assessor Final Verification (NEVER auto-called by AI)
  // =========================================================
  app.post('/api/rpl/workers/:id/assessor-decision', async (req, res) => {
    try {
      const actor = await resolveActor(req);
      const { decision, assessorName, assessorRemarks, evidenceRequestNote, checklist } = req.body || {};
      const allowedDecisions: AssessmentStatus[] = [
        'under_review',
        'evidence_requested',
        'approved',
        'bridge_training',
        'rejected',
      ];
      if (!allowedDecisions.includes(decision)) {
        return res.status(400).json({ error: 'Invalid assessor decision.' });
      }
      if (!assessorName || typeof assessorName !== 'string' || !assessorName.trim()) {
        return res.status(400).json({ error: 'Please enter the authorised assessor name.' });
      }
      const updated = await recordAssessorDecision({
        workerId: req.params.id,
        decision,
        assessorName: assessorName.trim(),
        assessorEmail: actor.email,
        assessorRemarks: typeof assessorRemarks === 'string' ? assessorRemarks : '',
        evidenceRequestNote: typeof evidenceRequestNote === 'string' ? evidenceRequestNote : '',
        checklist: Array.isArray(checklist) ? checklist : [],
      });
      if (!updated) return res.status(404).json({ error: 'Worker record not found.' });
      res.json({ worker: updated });
    } catch (err: any) {
      console.error('POST assessor decision error:', err);
      res.status(500).json({ error: 'Unable to save assessor decision.' });
    }
  });

  // =========================================================
  // Admin Dashboard Analytics
  // =========================================================
  app.get('/api/rpl/admin/stats', async (_req, res) => {
    try {
      const data = await getAdminAnalytics();
      res.json(data);
    } catch (err: any) {
      console.error('GET /api/rpl/admin/stats error:', err);
      res.status(500).json({ error: 'Unable to load analytics.' });
    }
  });

  // =========================================================
  // Certificates & Public Verification (STRICTLY SEPARATED FROM AI REPORTS)
  // =========================================================
  app.get('/api/rpl/certificates', async (req, res) => {
    try {
      const workerId = typeof req.query.workerId === 'string' && req.query.workerId.trim()
        ? req.query.workerId.trim()
        : undefined;
      const certificates = await listCertificates(workerId);
      res.json({ certificates });
    } catch (err: any) {
      console.error('GET /api/rpl/certificates error:', err);
      res.status(500).json({ error: 'Unable to load certificates.' });
    }
  });

  app.get('/api/rpl/certificates/verify/:certNumber', async (req, res) => {
    try {
      const cert = await verifyCertificateByNumber(req.params.certNumber || '');
      if (!cert) {
        return res.status(404).json({
          valid: false,
          message: 'Certificate number not found, pending issuance, or revoked.',
        });
      }
      return res.json({ valid: true, certificate: cert });
    } catch (err: any) {
      console.error('GET /api/rpl/certificates/verify error:', err);
      return res.status(500).json({ valid: false, message: 'Unable to verify certificate right now.' });
    }
  });

  app.post('/api/rpl/certificates/recommend', async (req, res) => {
    try {
      const actor = await resolveActor(req);
      const declaredRole = typeof req.headers['x-skillpro-role'] === 'string' ? req.headers['x-skillpro-role'] : actor.role;
      if (declaredRole === 'worker' || actor.role === 'worker') {
        return res.status(403).json({ error: 'Only authorised assessors or issuing admins may recommend certification.' });
      }
      const { workerId, assessorName, remarks } = req.body || {};
      if (!workerId || typeof workerId !== 'string' || !assessorName || typeof assessorName !== 'string' || !assessorName.trim()) {
        return res.status(400).json({ error: 'Worker ID and assessor name are required.' });
      }
      const certificate = await recommendCertificate({
        workerId: workerId.trim(),
        assessorName: assessorName.trim(),
        actorEmail: actor.email,
        remarks: typeof remarks === 'string' ? remarks : undefined,
      });
      res.status(201).json({ certificate });
    } catch (err: any) {
      console.error('POST /api/rpl/certificates/recommend error:', err);
      res.status(400).json({ error: err?.message || 'Unable to submit recommendation.' });
    }
  });

  app.post('/api/rpl/certificates/issue', async (req, res) => {
    try {
      const actor = await resolveActor(req);
      const declaredRole = typeof req.headers['x-skillpro-role'] === 'string' ? req.headers['x-skillpro-role'] : actor.role;
      if (declaredRole !== 'admin') {
        return res.status(403).json({
          error: 'Only authorised issuing personnel (Admin) can officially issue certificates.',
        });
      }
      const { workerId, issuingAuthority, issuingOrganisation, nsqfLevel, remarks } = req.body || {};
      if (!workerId || typeof workerId !== 'string' || !issuingAuthority || typeof issuingAuthority !== 'string' || !issuingAuthority.trim()) {
        return res.status(400).json({ error: 'Worker ID and issuing authority name are required.' });
      }
      const certificate = await issueCertificate({
        workerId: workerId.trim(),
        issuingAuthority: issuingAuthority.trim(),
        issuingOrganisation: typeof issuingOrganisation === 'string' ? issuingOrganisation : undefined,
        nsqfLevel: typeof nsqfLevel === 'string' ? nsqfLevel : undefined,
        issuedByEmail: actor.email,
        remarks: typeof remarks === 'string' ? remarks : undefined,
      });
      res.status(201).json({ certificate });
    } catch (err: any) {
      console.error('POST /api/rpl/certificates/issue error:', err);
      res.status(400).json({ error: err?.message || 'Unable to issue certificate.' });
    }
  });

  app.post('/api/rpl/certificates/:certNumber/revoke', async (req, res) => {
    try {
      const actor = await resolveActor(req);
      const declaredRole = typeof req.headers['x-skillpro-role'] === 'string' ? req.headers['x-skillpro-role'] : actor.role;
      if (declaredRole !== 'admin') {
        return res.status(403).json({
          error: 'Only authorised issuing personnel (Admin) can revoke certificates.',
        });
      }
      const updated = await revokeCertificate(req.params.certNumber || '', actor.email);
      if (!updated) {
        return res.status(404).json({ error: 'Certificate not found.' });
      }
      res.json({ certificate: updated });
    } catch (err: any) {
      console.error('POST /api/rpl/certificates/revoke error:', err);
      res.status(500).json({ error: 'Unable to revoke certificate.' });
    }
  });

  // =========================================================
  // AI Endpoint 1: Voice-First Auto Extraction
  // ("I have been doing tailoring work for five years")
  // =========================================================
  app.post('/api/rpl/ai/voice-extract', async (req, res) => {
    const rate = checkAiRateLimit(req.ip || 'unknown');
    if (!rate.allowed) {
      return res.status(429).json({ error: `Please wait ${rate.retryAfterSec}s before trying again.` });
    }

    const { transcript, language = 'en' } = req.body || {};
    const safeLang: WorkerLanguage = language === 'te' || language === 'hi' ? language : 'en';
    if (!transcript || typeof transcript !== 'string' || !transcript.trim()) {
      return res.status(400).json({ error: 'Please speak or type a short sentence about your work.' });
    }

    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.json(localVoiceExtract(transcript, safeLang));
      }

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: [
          'You help informal-sector workers in India register on SKILLPRO AI using minimal voice input.',
          'They may speak English, Telugu, or Hindi (or mixed).',
          `Known technical occupations: ${TECHNICAL_OCCUPATIONS.join(', ')}.`,
          `Known non-technical occupations: ${NON_TECHNICAL_OCCUPATIONS.join(', ')}.`,
          'Pick the closest known occupation if it matches, otherwise return a clear short occupation name in English.',
          'Extract years of experience as a number (default 1 if not stated, never fabricate high numbers).',
          `Write simpleReply in very easy, warm ${languageName(safeLang)} confirming what you understood without technical words.`,
        ].join('\n'),
        input: `Worker said: "${transcript.trim().slice(0, 1200)}"`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              candidateName: { type: 'string' },
              occupation: { type: 'string' },
              category: { type: 'string', enum: ['technical', 'non_technical'] },
              yearsExperience: { type: 'integer' },
              skillsDetected: { type: 'array', items: { type: 'string' } },
              simpleReply: { type: 'string' },
            },
            required: ['occupation', 'category', 'yearsExperience', 'skillsDetected', 'simpleReply'],
          },
        },
        generation_config: { thinking_level: 'low' },
      });

      const parsed = JSON.parse((interaction.output_text || '{}').trim());
      return res.json({
        mode: 'live_ai',
        candidateName: typeof parsed.candidateName === 'string' ? parsed.candidateName : '',
        occupation: String(parsed.occupation || 'General worker'),
        category: parsed.category === 'technical' ? 'technical' : 'non_technical',
        yearsExperience: Math.max(1, Math.min(50, Number(parsed.yearsExperience) || 1)),
        language: safeLang,
        skillsDetected: Array.isArray(parsed.skillsDetected) ? parsed.skillsDetected.slice(0, 8).map(String) : [],
        simpleReply: String(parsed.simpleReply || 'Thank you! I understood your work.'),
      });
    } catch (err: any) {
      console.error('AI voice-extract error:', err?.message || err);
      const fallback = localVoiceExtract(transcript, safeLang);
      return res.json({
        ...fallback,
        notice: 'Demonstration Mode: Live AI temporarily unavailable, so offline matching was used.',
      });
    }
  });

  // =========================================================
  // AI Endpoint 2: Simple Occupation-Specific Follow-Up Questions
  // =========================================================
  app.post('/api/rpl/ai/followups', async (req, res) => {
    const { occupation = 'Electrician', yearsExperience = 2, workSummary = '', language = 'en' } = req.body || {};
    const safeLang: WorkerLanguage = language === 'te' || language === 'hi' ? language : 'en';
    const std = await getStandardByOccupation(String(occupation)).catch(() => findStandardForOccupation(String(occupation)));

    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.json({
          mode: 'demo_fallback',
          questions: std.sampleQuestions[safeLang] || std.sampleQuestions.en,
        });
      }

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: `Ask ONLY 3 very short, warm, easy-to-answer follow-up questions in ${languageName(safeLang)} for a ${occupation} with ${yearsExperience} years of experience. Use simple everyday words. Never mention NSQF, competencies, rubrics, or jargon. Ask only what is still missing based on what they already said.`,
        input: `Worker has already shared: "${String(workSummary || 'Nothing yet').slice(0, 800)}". Give 3 short questions.`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              questions: { type: 'array', items: { type: 'string' } },
            },
            required: ['questions'],
          },
        },
        generation_config: { thinking_level: 'low' },
      });

      const parsed = JSON.parse((interaction.output_text || '{}').trim());
      if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        return res.json({
          mode: 'live_ai',
          questions: parsed.questions.slice(0, 3).map(String),
        });
      }
      return res.json({ mode: 'demo_fallback', questions: std.sampleQuestions[safeLang] || std.sampleQuestions.en });
    } catch (err: any) {
      console.error('AI followups error:', err?.message || err);
      return res.json({
        mode: 'demo_fallback',
        questions: std.sampleQuestions[safeLang] || std.sampleQuestions.en,
      });
    }
  });

  // =========================================================
  // AI Endpoint 3: Multimodal Skill Analysis Engine
  // (Supports text, voice transcript, Q&A, AND uploaded photos/PDFs)
  // =========================================================
  app.post('/api/rpl/ai/analyze', async (req, res) => {
    const rate = checkAiRateLimit(req.ip || 'unknown');
    if (!rate.allowed) {
      return res.status(429).json({ error: `Please wait ${rate.retryAfterSec}s before running another analysis.` });
    }

    const { workerId, workerData } = req.body || {};
    let worker: WorkerRecord | null = null;
    if (workerId) {
      worker = await getWorkerById(String(workerId)).catch(() => null);
    }
    if (!worker && workerData) {
      worker = workerData as WorkerRecord;
    }
    if (!worker || !worker.occupation) {
      return res.status(400).json({ error: 'Worker profile with occupation is required.' });
    }

    const safeLang: WorkerLanguage = worker.language === 'te' || worker.language === 'hi' ? worker.language : 'en';
    const std = await getStandardByOccupation(worker.occupation).catch(() => findStandardForOccupation(worker.occupation));

    try {
      if (!process.env.GEMINI_API_KEY) {
        const demoResult = runLocalDemoAnalysis(worker, std);
        if (workerId) {
          await saveWorkerRecord({
            ...worker,
            aiAnalysis: demoResult,
            assessmentStatus:
              ['approved', 'bridge_training', 'rejected', 'evidence_requested'].includes(worker.assessmentStatus)
                ? worker.assessmentStatus
                : 'ai_analyzed',
          });
        }
        return res.json({ analysis: demoResult });
      }

      const ai = getGeminiClient();

      const rubricDescription = std.units
        .map(
          (u) =>
            `- ${u.code} (${u.category}, weight ${u.weight} pts): ${u.title} — ${u.description}. Bridge module if missing: ${u.bridgeModule}`
        )
        .join('\n');

      const workerTextBlock = [
        `Worker Name: ${worker.candidateName}`,
        `Occupation: ${worker.occupation} (${worker.category})`,
        `Years of Experience: ${worker.yearsExperience}`,
        `Preferred Language: ${languageName(safeLang)}`,
        `Work Description: ${worker.workSummary || 'Not provided'}`,
        worker.voiceTranscript ? `Voice Transcript: ${worker.voiceTranscript}` : '',
        (worker.qaResponses || []).length > 0
          ? `Follow-up Answers:\n${worker.qaResponses.map((q) => `Q: ${q.question}\nA: ${q.answer}`).join('\n')}`
          : '',
        `Selected Tasks: ${(worker.selectedTasks || []).join(', ') || 'None selected'}`,
        `Selected Tools: ${(worker.selectedTools || []).join(', ') || 'None selected'}`,
        `Safety Practices Followed: ${(worker.safetyPractices || []).join(', ') || 'None selected'}`,
        `Evidence Metadata: ${(worker.evidence || []).map((e) => `${e.type} - ${e.label} (${e.fileName}): ${e.note || ''}`).join('; ') || 'None uploaded'}`,
      ]
        .filter(Boolean)
        .join('\n');

      const inputBlocks: Array<{ type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string } | { type: 'document'; mime_type: string; data: string }> = [];

      // Attach up to 3 uploaded photos/documents for real multimodal Gemini analysis
      const attachable = (worker.evidence || [])
        .filter((e) => typeof e.dataUrl === 'string' && e.dataUrl.startsWith('data:'))
        .slice(0, 3);
      for (const ev of attachable) {
        const parsed = parseDataUrl(ev.dataUrl!);
        if (!parsed) continue;
        if (parsed.mimeType === 'application/pdf') {
          inputBlocks.push({ type: 'document', mime_type: 'application/pdf', data: parsed.data });
        } else {
          inputBlocks.push({ type: 'image', mime_type: parsed.mimeType, data: parsed.data });
        }
      }

      inputBlocks.push({
        type: 'text',
        text: `Analyse this worker's practical skills against the NSQF rubric below.\n\nQUALIFICATION PACK: ${std.title} (${std.qpCode || std.code}, ${std.nsqfLevel})\nRUBRIC UNITS (total 100 pts):\n${rubricDescription}\n\nWORKER SUBMISSION:\n${workerTextBlock}`,
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: [
          'You are SKILLPRO AI, an assistive Recognition of Prior Learning (RPL) skill analysis engine for the Ministry of Skill Development and Entrepreneurship (MSDE), India.',
          'CRITICAL RULES:',
          '1. NEVER auto-certify or claim the worker is officially certified. Final certification always belongs to an authorised human assessor.',
          '2. Use SIMPLE, warm, dignified everyday words for simpleSummaryEn and simpleSummaryLocalized so workers with limited education immediately understand what they did well and what to show next.',
          `3. Write simpleSummaryLocalized in natural, friendly ${languageName(safeLang)}.`,
          '4. Ground EVERY score strictly in the provided weighted rubric units and explain the exact reason for each finding.',
          '5. If no evidence or mention exists for safety practices, mark safety as "Needs Verification" — never assume unmentioned skills.',
          '6. Describe what you honestly observe in any attached photo/document inside evidenceFindings.',
        ].join('\n'),
        input: inputBlocks,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              estimatedSkillLevel: {
                type: 'string',
                enum: [
                  'Beginner (Level 1-2)',
                  'Intermediate (Level 3)',
                  'Skilled Practitioner (Level 4)',
                  'Master Practitioner (Level 5)',
                ],
              },
              overallRubricScore: { type: 'integer' },
              rubricBreakdown: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    unitCode: { type: 'string' },
                    unitTitle: { type: 'string' },
                    category: { type: 'string' },
                    weight: { type: 'integer' },
                    score: { type: 'integer' },
                    status: { type: 'string', enum: ['Demonstrated', 'Partial', 'Needs Verification'] },
                    matchedSignals: { type: 'array', items: { type: 'string' } },
                    reason: { type: 'string' },
                    bridgeModule: { type: 'string' },
                  },
                  required: ['unitCode', 'unitTitle', 'weight', 'score', 'status', 'reason'],
                },
              },
              identifiedSkills: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    skill: { type: 'string' },
                    confidence: { type: 'string', enum: ['Strong', 'Moderate'] },
                    evidenceSource: { type: 'string' },
                    explanation: { type: 'string' },
                  },
                  required: ['skill', 'confidence', 'explanation'],
                },
              },
              demonstratedCompetencies: { type: 'array', items: { type: 'string' } },
              needsVerification: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    competency: { type: 'string' },
                    reason: { type: 'string' },
                    suggestedEvidence: { type: 'string' },
                  },
                  required: ['competency', 'reason', 'suggestedEvidence'],
                },
              },
              recommendedTraining: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    module: { type: 'string' },
                    duration: { type: 'string' },
                    priority: { type: 'string', enum: ['High', 'Medium', 'Optional'] },
                    reason: { type: 'string' },
                  },
                  required: ['module', 'duration', 'priority', 'reason'],
                },
              },
              simpleSummaryEn: { type: 'string' },
              simpleSummaryLocalized: { type: 'string' },
              evidenceFindings: { type: 'array', items: { type: 'string' } },
            },
            required: [
              'estimatedSkillLevel',
              'overallRubricScore',
              'rubricBreakdown',
              'identifiedSkills',
              'demonstratedCompetencies',
              'needsVerification',
              'recommendedTraining',
              'simpleSummaryEn',
              'simpleSummaryLocalized',
              'evidenceFindings',
            ],
          },
        },
        generation_config: { thinking_level: 'low' },
      });

      const parsed = JSON.parse((interaction.output_text || '{}').trim());
      const breakdownSum = Array.isArray(parsed.rubricBreakdown)
        ? parsed.rubricBreakdown.reduce((acc: number, item: any) => acc + Math.max(0, Number(item.score) || 0), 0)
        : Number(parsed.overallRubricScore) || 0;

      const analysis: AiAnalysisResult = {
        mode: 'live_ai',
        modelUsed: 'gemini-helium',
        occupationUnderstood: worker.occupation,
        estimatedSkillLevel: parsed.estimatedSkillLevel || 'Intermediate (Level 3)',
        nsqfLevelSuggested: std.nsqfLevel,
        qualificationPackCode: std.qpCode || std.code,
        overallRubricScore: Math.max(0, Math.min(100, Math.round(breakdownSum))),
        rubricBreakdown: (parsed.rubricBreakdown || []).map((u: any) => ({
          unitCode: String(u.unitCode || ''),
          unitTitle: String(u.unitTitle || ''),
          category: String(u.category || 'Core Skill'),
          weight: Math.max(1, Number(u.weight) || 25),
          score: Math.max(0, Number(u.score) || 0),
          status: u.status === 'Demonstrated' || u.status === 'Partial' ? u.status : 'Needs Verification',
          matchedSignals: Array.isArray(u.matchedSignals) ? u.matchedSignals.map(String) : [],
          reason: String(u.reason || ''),
          bridgeModule: String(u.bridgeModule || 'Short practical refresher'),
        })),
        identifiedSkills: (parsed.identifiedSkills || []).map((s: any) => ({
          skill: String(s.skill || ''),
          confidence: s.confidence === 'Strong' ? 'Strong' : 'Moderate',
          evidenceSource: String(s.evidenceSource || 'Worker submission'),
          explanation: String(s.explanation || ''),
        })),
        demonstratedCompetencies: Array.isArray(parsed.demonstratedCompetencies)
          ? parsed.demonstratedCompetencies.map(String)
          : [],
        needsVerification: (parsed.needsVerification || []).map((n: any) => ({
          competency: String(n.competency || ''),
          reason: String(n.reason || ''),
          suggestedEvidence: String(n.suggestedEvidence || 'Show during practical check.'),
        })),
        recommendedTraining: (parsed.recommendedTraining || []).map((t: any) => ({
          module: String(t.module || ''),
          duration: String(t.duration || '1–2 days'),
          priority: t.priority === 'High' || t.priority === 'Optional' ? t.priority : 'Medium',
          reason: String(t.reason || ''),
        })),
        simpleSummaryEn: String(parsed.simpleSummaryEn || ''),
        simpleSummaryLocalized: String(parsed.simpleSummaryLocalized || parsed.simpleSummaryEn || ''),
        language: safeLang,
        evidenceFindings: Array.isArray(parsed.evidenceFindings) ? parsed.evidenceFindings.map(String) : [],
        humanCertificationNote:
          'This AI summary is only a helper. An authorised human assessor will review your work and make the final certification decision.',
        analyzedAt: new Date().toISOString(),
      };

      if (workerId) {
        await saveWorkerRecord({
          ...worker,
          aiAnalysis: analysis,
          assessmentStatus:
            ['approved', 'bridge_training', 'rejected', 'evidence_requested'].includes(worker.assessmentStatus)
              ? worker.assessmentStatus
              : 'ai_analyzed',
        });
      }

      return res.json({ analysis });
    } catch (err: any) {
      console.error('AI analyze error:', err?.message || err);
      const demoResult = runLocalDemoAnalysis(
        worker,
        std,
        'Demonstration Mode: Live AI analysis could not be reached right now, so a transparent NSQF rubric check was shown instead.'
      );
      if (workerId) {
        await saveWorkerRecord({
          ...worker,
          aiAnalysis: demoResult,
          assessmentStatus:
            ['approved', 'bridge_training', 'rejected', 'evidence_requested'].includes(worker.assessmentStatus)
              ? worker.assessmentStatus
              : 'ai_analyzed',
        }).catch(() => {});
      }
      return res.json({ analysis: demoResult });
    }
  });

  // =========================================================
  // AI Endpoint 4: SkillPro Assistant (Simple Step-by-Step Guide)
  // =========================================================
  app.post('/api/rpl/ai/assistant', async (req, res) => {
    const rate = checkAiRateLimit(req.ip || 'unknown');
    if (!rate.allowed) {
      return res.status(429).json({ error: `Please wait ${rate.retryAfterSec}s before sending another message.` });
    }

    const { messages = [], language = 'en', workerOccupation = '' } = req.body || {};
    const safeLang: WorkerLanguage = language === 'te' || language === 'hi' ? language : 'en';
    const cleanMessages = Array.isArray(messages)
      ? messages
          .slice(-10)
          .filter((m: any) => m && typeof m.text === 'string' && m.text.trim())
          .map((m: any) => `${m.role === 'user' ? 'Worker' : 'SkillPro Assistant'}: ${m.text.trim().slice(0, 600)}`)
      : [];

    const lastUserText =
      [...messages].reverse().find((m: any) => m?.role === 'user')?.text?.toString() || '';

    const demoFallbackReply = () => {
      const lower = lastUserText.toLowerCase();
      if (!workerOccupation && /tailor|electric|plumb|cook|farm|driv|carpenter|mechanic|weld|clean|beauty|sales|care|office|టైలర్|రైతు|दर्जी|किसान|बिजली/.test(lower)) {
        const extracted = localVoiceExtract(lastUserText, safeLang);
        return {
          mode: 'demo_fallback' as const,
          reply:
            safeLang === 'te'
              ? `చాలా బాగుంది! మీరు ${extracted.occupation} పని చేస్తారని అర్థమైంది. ఈ పనిని మీరు ఎన్ని సంవత్సరాలుగా చేస్తున్నారు?`
              : safeLang === 'hi'
                ? `बहुत बढ़िया! मैंने समझा कि आप ${extracted.occupation} का काम करते हैं। आप यह काम कितने सालों से कर रहे हैं?`
                : `Great! I understand you work as a ${extracted.occupation}. How many years have you been doing this work?`,
          quickReplies:
            safeLang === 'te'
              ? ['2 సంవత్సరాలు', '5 సంవత్సరాలు', '8+ సంవత్సరాలు']
              : safeLang === 'hi'
                ? ['2 साल', '5 साल', '8+ साल']
                : ['2 years', '5 years', '8+ years'],
        };
      }
      if (/year|yr|saal|సంవత్సర|साल|\d/.test(lower)) {
        return {
          mode: 'demo_fallback' as const,
          reply:
            safeLang === 'te'
              ? 'ధన్యవాదాలు! మీరు రోజూ చేయగల ముఖ్యమైన పనులు 2 లేదా 3 చెప్పండి. పూర్తయ్యాక నేను మీ నైపుణ్యాలను సులభంగా జాబితా చేస్తాను.'
              : safeLang === 'hi'
                ? 'धन्यवाद! आप रोज़ कौन से 2 या 3 मुख्य काम करते हैं? बताइए, फिर मैं आपकी आसान कौशल सूची बना दूँगा।'
                : 'Thank you! Tell me 2 or 3 things you can do well in your work. Then I can prepare your simple skill summary for an assessor to review.',
          quickReplies:
            safeLang === 'te'
              ? ['ఇప్పుడు విశ్లేషణ చూడు', 'ఫోటో జతచేయి']
              : safeLang === 'hi'
                ? ['मेरा विश्लेषण देखें', 'फोटो जोड़ें']
                : ['See my skill summary', 'Add a work photo'],
        };
      }
      return {
        mode: 'demo_fallback' as const,
        reply:
          safeLang === 'te'
            ? 'నేను మీ SkillPro అసిస్టెంట్. మీరు ఏ పని చేస్తారో చెప్పండి (ఉదా: ఎలక్ట్రీషియన్, టైలర్, రైతు, వంట).'
            : safeLang === 'hi'
              ? 'मैं आपका SkillPro असिस्टेंट हूँ। आप कौन सा काम करते हैं? (जैसे: इलेक्ट्रिशियन, दर्जी, किसान, रसोइया)'
              : 'I am SkillPro Assistant! Tell me what work you do (for example: Electrician, Tailor, Farmer, Cook, or Driver) and I will guide you one easy question at a time.',
        quickReplies:
          safeLang === 'te'
            ? ['నేను టైలర్‌ను', 'నేను ఎలక్ట్రీషియన్‌ను', 'నేను రైతును']
            : safeLang === 'hi'
              ? ['मैं दर्जी हूँ', 'मैं इलेक्ट्रिशियन हूँ', 'मैं किसान हूँ']
              : ['I am a tailor', 'I am an electrician', 'I am a farmer'],
      };
    };

    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.json(demoFallbackReply());
      }

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: [
          'You are "SkillPro Assistant", a very friendly, warm, patient helper guiding Indian informal-sector workers (electricians, farmers, tailors, cooks, drivers, plumbers, etc.) step by step.',
          `Always reply in simple, everyday ${languageName(safeLang)}.`,
          'Rules:',
          '- Use 1–3 short sentences only.',
          '- Ask ONLY ONE easy question at a time (1. What work? 2. How many years? 3. What specific tasks? 4. Mention photo & human assessor review).',
          '- NEVER use technical words like NSQF, rubric, QP, NOS, score, algorithm, or competency matrix.',
          '- Remind workers kindly that a real human assessor checks their work for final approval.',
          'Also provide 2 or 3 super-short tap-to-answer quickReplies in the same language.',
        ].join('\n'),
        input: `${workerOccupation ? `Worker Occupation: ${workerOccupation}\n\n` : ''}Conversation so far:\n${cleanMessages.join('\n')}\n\nSkillPro Assistant:`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string' },
              quickReplies: { type: 'array', items: { type: 'string' } },
            },
            required: ['reply', 'quickReplies'],
          },
        },
        generation_config: { thinking_level: 'low' },
      });

      const parsed = JSON.parse((interaction.output_text || '{}').trim());
      return res.json({
        mode: 'live_ai',
        reply: String(parsed.reply || 'Tell me what work you do and I will help you!'),
        quickReplies: Array.isArray(parsed.quickReplies) ? parsed.quickReplies.slice(0, 3).map(String) : [],
      });
    } catch (err: any) {
      console.error('AI assistant error:', err?.message || err);
      return res.json(demoFallbackReply());
    }
  });

  // Serve Vite in dev or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`SKILLPRO AI server running at http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
