import { asc, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { rplAuditLogs, rplCertificates, rplEvidence, rplStandards, rplWorkers } from './schema.ts';
import {
  INITIAL_SAMPLE_WORKERS,
  INITIAL_STANDARDS,
  findStandardForOccupation,
} from '../data/skillproCatalog.ts';
import type {
  AdminStats,
  AiAnalysisResult,
  AssessmentStatus,
  CertificateRecord,
  CertificateStatus,
  ChecklistEntry,
  EvidenceItem,
  NosUnit,
  QaResponse,
  QualificationStandard,
  WorkerCategory,
  WorkerLanguage,
  WorkerRecord,
} from '../types/rpl.ts';

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapStandardRow(row: typeof rplStandards.$inferSelect): QualificationStandard {
  return {
    id: row.id,
    code: row.code,
    occupation: row.occupation,
    category: (row.category === 'technical' ? 'technical' : 'non_technical') as WorkerCategory,
    title: row.title,
    nsqfLevel: row.nsqfLevel,
    sector: row.sector,
    qpCode: row.qpCode,
    description: row.description,
    units: safeJsonParse<NosUnit[]>(row.unitsJson, []),
    commonTasks: safeJsonParse<string[]>(row.commonTasksJson, []),
    commonTools: safeJsonParse<string[]>(row.commonToolsJson, []),
    safetyChecks: safeJsonParse<string[]>(row.safetyChecksJson, []),
    sampleQuestions: safeJsonParse<Record<WorkerLanguage, string[]>>(row.sampleQuestionsJson, {
      en: [],
      te: [],
      hi: [],
    }),
    updatedBy: row.updatedBy,
    updatedAt: row.updatedAt?.toISOString(),
  };
}

function mapEvidenceRow(row: typeof rplEvidence.$inferSelect): EvidenceItem {
  return {
    id: row.clientId || `ev-${row.id}`,
    dbId: row.id,
    workerId: row.workerId,
    criterionCode: row.criterionCode,
    label: row.label,
    type: (row.evidenceType as EvidenceItem['type']) || 'photo',
    fileName: row.fileName,
    mimeType: row.mimeType,
    fileSizeBytes: row.fileSizeBytes,
    dataUrl: row.dataUrl || undefined,
    note: row.note,
    aiObservation: row.aiObservation || undefined,
    capturedAt: row.capturedAt || row.createdAt.toISOString(),
  };
}

function mapWorkerRow(
  row: typeof rplWorkers.$inferSelect,
  evidenceList: EvidenceItem[]
): WorkerRecord {
  return {
    id: row.id,
    ownerUid: row.ownerUid || undefined,
    candidateName: row.candidateName,
    ageGroup: row.ageGroup || undefined,
    phone: row.phone || undefined,
    district: row.district || undefined,
    occupation: row.occupation,
    occupationCustom: row.occupationCustom || undefined,
    category: (row.category === 'technical' ? 'technical' : 'non_technical') as WorkerCategory,
    yearsExperience: row.yearsExperience,
    language: (row.language === 'te' || row.language === 'hi' ? row.language : 'en') as WorkerLanguage,
    workSummary: row.workSummary,
    voiceTranscript: row.voiceTranscript || undefined,
    qaResponses: safeJsonParse<QaResponse[]>(row.qaResponsesJson, []),
    selectedTasks: safeJsonParse<string[]>(row.selectedTasksJson, []),
    selectedTools: safeJsonParse<string[]>(row.selectedToolsJson, []),
    safetyPractices: safeJsonParse<string[]>(row.safetyPracticesJson, []),
    aiAnalysis: row.aiAnalysisJson ? safeJsonParse<AiAnalysisResult | null>(row.aiAnalysisJson, null) : null,
    checklist: safeJsonParse<ChecklistEntry[]>(row.practicalChecklistJson, []),
    evidence: evidenceList,
    assessmentStatus: (row.assessmentStatus as AssessmentStatus) || 'draft',
    assessorName: row.assessorName || undefined,
    assessorEmail: row.assessorEmail || undefined,
    assessorRemarks: row.assessorRemarks || undefined,
    evidenceRequestNote: row.evidenceRequestNote || undefined,
    reviewedAt: row.reviewedAt || undefined,
    syncState: row.syncState === 'queued_offline' ? 'queued_offline' : 'synced',
    isSample: row.isSample,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

let seedPromise: Promise<void> | null = null;

export async function ensureRplSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const existingStandards = await db.select({ id: rplStandards.id }).from(rplStandards).limit(1);
      if (existingStandards.length === 0) {
        for (const std of INITIAL_STANDARDS) {
          await db
            .insert(rplStandards)
            .values({
              code: std.code,
              occupation: std.occupation,
              category: std.category,
              title: std.title,
              nsqfLevel: std.nsqfLevel,
              sector: std.sector,
              qpCode: std.qpCode,
              description: std.description,
              unitsJson: JSON.stringify(std.units),
              commonTasksJson: JSON.stringify(std.commonTasks),
              commonToolsJson: JSON.stringify(std.commonTools),
              safetyChecksJson: JSON.stringify(std.safetyChecks),
              sampleQuestionsJson: JSON.stringify(std.sampleQuestions),
              updatedBy: 'seed',
            })
            .onConflictDoNothing();
        }
      }

      const existingWorkers = await db.select({ id: rplWorkers.id }).from(rplWorkers).limit(1);
      if (existingWorkers.length === 0) {
        for (const w of INITIAL_SAMPLE_WORKERS) {
          await db
            .insert(rplWorkers)
            .values({
              id: w.id,
              ownerUid: '',
              candidateName: w.candidateName,
              ageGroup: w.ageGroup || '',
              phone: w.phone || '',
              district: w.district || '',
              occupation: w.occupation,
              occupationCustom: w.occupationCustom || '',
              category: w.category,
              yearsExperience: w.yearsExperience,
              language: w.language,
              workSummary: w.workSummary,
              voiceTranscript: w.voiceTranscript || '',
              qaResponsesJson: JSON.stringify(w.qaResponses || []),
              selectedTasksJson: JSON.stringify(w.selectedTasks || []),
              selectedToolsJson: JSON.stringify(w.selectedTools || []),
              safetyPracticesJson: JSON.stringify(w.safetyPractices || []),
              aiAnalysisJson: w.aiAnalysis ? JSON.stringify(w.aiAnalysis) : '',
              practicalChecklistJson: JSON.stringify(w.checklist || []),
              assessmentStatus: w.assessmentStatus,
              assessorName: w.assessorName || '',
              assessorEmail: w.assessorEmail || '',
              assessorRemarks: w.assessorRemarks || '',
              evidenceRequestNote: w.evidenceRequestNote || '',
              reviewedAt: w.reviewedAt || '',
              syncState: 'synced',
              isSample: true,
            })
            .onConflictDoNothing();

          for (const ev of w.evidence || []) {
            await db.insert(rplEvidence).values({
              clientId: ev.id,
              workerId: w.id,
              criterionCode: ev.criterionCode,
              label: ev.label,
              evidenceType: ev.type,
              fileName: ev.fileName,
              mimeType: ev.mimeType || 'image/jpeg',
              fileSizeBytes: ev.fileSizeBytes || 0,
              dataUrl: ev.dataUrl || '',
              aiObservation: ev.aiObservation || '',
              note: ev.note || '',
              capturedAt: ev.capturedAt || 'Sample record',
            });
          }
        }
        await db.insert(rplAuditLogs).values({
          workerId: 'RPL-ELC-001',
          actorEmail: 'system',
          actorRole: 'system',
          action: 'SEED_INITIALIZED',
          details: 'Initialised 17 NSQF standards (8 technical, 9 non-technical) and 8 sample worker records.',
        });
      }

      const existingCerts = await db.select({ id: rplCertificates.id }).from(rplCertificates).limit(1);
      if (existingCerts.length === 0) {
        const allWorkers = await db.select().from(rplWorkers).orderBy(asc(rplWorkers.id));
        const approvedWorker =
          allWorkers.find((w) => w.assessmentStatus === 'approved') || allWorkers[0];
        if (approvedWorker) {
          const parsedAnalysis = approvedWorker.aiAnalysisJson
            ? safeJsonParse<AiAnalysisResult | null>(approvedWorker.aiAnalysisJson, null)
            : null;
          const std = findStandardForOccupation(approvedWorker.occupation);
          const comps =
            parsedAnalysis?.demonstratedCompetencies?.length
              ? parsedAnalysis.demonstratedCompetencies.slice(0, 6)
              : std.commonTasks.slice(0, 4);

          await db
            .insert(rplCertificates)
            .values({
              certificateNumber: 'MSDE-SP-2026-0001',
              workerId: approvedWorker.id,
              workerName: approvedWorker.candidateName,
              occupation: approvedWorker.occupation,
              category: approvedWorker.category,
              title: `${approvedWorker.occupation} Practical Skill Recognition Certificate`,
              competenciesJson: JSON.stringify(comps),
              nsqfLevel: std.nsqfLevel,
              qpCode: std.qpCode || std.code,
              issuingOrganisation: 'SkillPro AI · MSDE Authorised Issuing Authority (Sample)',
              issuingAuthority: 'Director, RPL Certification Cell',
              recommendedByAssessor: approvedWorker.assessorName || 'Dr. Kavita Rao',
              issuedByEmail: 'admin-demo@skillpro.gov.in',
              issueDate: '2026-01-15',
              verificationStatus: 'issued',
              remarks: 'Sample verified RPL certificate issued after human assessor review.',
            })
            .onConflictDoNothing();
        }

        const secondWorker = allWorkers.find(
          (w) => w.id !== approvedWorker?.id && ['approved', 'ai_analyzed', 'under_review'].includes(w.assessmentStatus)
        );
        if (secondWorker) {
          const std2 = findStandardForOccupation(secondWorker.occupation);
          await db
            .insert(rplCertificates)
            .values({
              certificateNumber: 'REC-SP-2026-0002',
              workerId: secondWorker.id,
              workerName: secondWorker.candidateName,
              occupation: secondWorker.occupation,
              category: secondWorker.category,
              title: `${secondWorker.occupation} Practical Skill Recognition Certificate`,
              competenciesJson: JSON.stringify(std2.commonTasks.slice(0, 4)),
              nsqfLevel: '',
              qpCode: std2.qpCode || std2.code,
              issuingOrganisation: 'SkillPro AI · MSDE Authorised Issuing Authority',
              issuingAuthority: '',
              recommendedByAssessor: secondWorker.assessorName || 'Dr. Kavita Rao',
              issuedByEmail: '',
              issueDate: '',
              verificationStatus: 'recommended',
              remarks: 'Recommended by assessor; awaiting official issuance by authorised authority.',
            })
            .onConflictDoNothing();
        }
      }
    } catch (err) {
      seedPromise = null;
      throw err;
    }
  })();
  return seedPromise;
}

export async function listStandards(): Promise<QualificationStandard[]> {
  await ensureRplSeeded();
  const rows = await db
    .select()
    .from(rplStandards)
    .orderBy(asc(rplStandards.category), asc(rplStandards.occupation));
  return rows.map(mapStandardRow);
}

export async function getStandardByOccupation(occupation: string): Promise<QualificationStandard> {
  const all = await listStandards();
  return findStandardForOccupation(occupation, all);
}

export async function upsertStandard(
  input: QualificationStandard,
  actorEmail: string
): Promise<QualificationStandard> {
  await ensureRplSeeded();
  const existing = await db
    .select()
    .from(rplStandards)
    .where(eq(rplStandards.code, input.code))
    .limit(1);

  if (existing.length > 0) {
    const [updated] = await db
      .update(rplStandards)
      .set({
        occupation: input.occupation.trim(),
        category: input.category,
        title: input.title.trim(),
        nsqfLevel: input.nsqfLevel.trim(),
        sector: input.sector.trim(),
        qpCode: (input.qpCode || '').trim(),
        description: (input.description || '').trim(),
        unitsJson: JSON.stringify(input.units || []),
        commonTasksJson: JSON.stringify(input.commonTasks || []),
        commonToolsJson: JSON.stringify(input.commonTools || []),
        safetyChecksJson: JSON.stringify(input.safetyChecks || []),
        sampleQuestionsJson: JSON.stringify(input.sampleQuestions || { en: [], te: [], hi: [] }),
        updatedBy: actorEmail,
        updatedAt: new Date(),
      })
      .where(eq(rplStandards.id, existing[0].id))
      .returning();

    await db.insert(rplAuditLogs).values({
      workerId: '',
      actorEmail,
      actorRole: 'admin',
      action: 'STANDARD_UPDATED',
      details: `Updated NSQF standard ${input.code} (${input.occupation} · ${input.nsqfLevel}).`,
    });

    return mapStandardRow(updated);
  }

  const [created] = await db
    .insert(rplStandards)
    .values({
      code: input.code.trim(),
      occupation: input.occupation.trim(),
      category: input.category,
      title: input.title.trim(),
      nsqfLevel: input.nsqfLevel.trim(),
      sector: input.sector.trim(),
      qpCode: (input.qpCode || '').trim(),
      description: (input.description || '').trim(),
      unitsJson: JSON.stringify(input.units || []),
      commonTasksJson: JSON.stringify(input.commonTasks || []),
      commonToolsJson: JSON.stringify(input.commonTools || []),
      safetyChecksJson: JSON.stringify(input.safetyChecks || []),
      sampleQuestionsJson: JSON.stringify(input.sampleQuestions || { en: [], te: [], hi: [] }),
      updatedBy: actorEmail,
    })
    .returning();

  await db.insert(rplAuditLogs).values({
    workerId: '',
    actorEmail,
    actorRole: 'admin',
    action: 'STANDARD_CREATED',
    details: `Created NSQF standard ${input.code} (${input.occupation}).`,
  });

  return mapStandardRow(created);
}

export async function listWorkers(): Promise<WorkerRecord[]> {
  await ensureRplSeeded();
  const [workerRows, evidenceRows] = await Promise.all([
    db.select().from(rplWorkers).orderBy(desc(rplWorkers.updatedAt)),
    db.select().from(rplEvidence).orderBy(desc(rplEvidence.createdAt)),
  ]);

  const byWorker = new Map<string, EvidenceItem[]>();
  for (const ev of evidenceRows) {
    const list = byWorker.get(ev.workerId) || [];
    list.push(mapEvidenceRow(ev));
    byWorker.set(ev.workerId, list);
  }

  return workerRows.map((row) => mapWorkerRow(row, byWorker.get(row.id) || []));
}

export async function getWorkerById(id: string): Promise<WorkerRecord | null> {
  await ensureRplSeeded();
  const rows = await db.select().from(rplWorkers).where(eq(rplWorkers.id, id)).limit(1);
  if (rows.length === 0) return null;
  const evRows = await db
    .select()
    .from(rplEvidence)
    .where(eq(rplEvidence.workerId, id))
    .orderBy(desc(rplEvidence.createdAt));
  return mapWorkerRow(rows[0], evRows.map(mapEvidenceRow));
}

export async function saveWorkerRecord(worker: WorkerRecord, actorEmail = 'worker'): Promise<WorkerRecord> {
  await ensureRplSeeded();
  const existing = await db.select({ id: rplWorkers.id }).from(rplWorkers).where(eq(rplWorkers.id, worker.id)).limit(1);

  const values = {
    ownerUid: worker.ownerUid || '',
    candidateName: worker.candidateName.trim().slice(0, 120),
    ageGroup: (worker.ageGroup || '').slice(0, 40),
    phone: (worker.phone || '').slice(0, 30),
    district: (worker.district || '').slice(0, 100),
    occupation: worker.occupation.trim().slice(0, 80),
    occupationCustom: (worker.occupationCustom || '').slice(0, 80),
    category: worker.category === 'technical' ? 'technical' : 'non_technical',
    yearsExperience: Math.max(0, Math.min(60, Math.round(Number(worker.yearsExperience) || 0))),
    language: worker.language === 'te' || worker.language === 'hi' ? worker.language : 'en',
    workSummary: (worker.workSummary || '').slice(0, 4000),
    voiceTranscript: (worker.voiceTranscript || '').slice(0, 4000),
    qaResponsesJson: JSON.stringify(worker.qaResponses || []),
    selectedTasksJson: JSON.stringify(worker.selectedTasks || []),
    selectedToolsJson: JSON.stringify(worker.selectedTools || []),
    safetyPracticesJson: JSON.stringify(worker.safetyPractices || []),
    aiAnalysisJson: worker.aiAnalysis ? JSON.stringify(worker.aiAnalysis) : '',
    practicalChecklistJson: JSON.stringify(worker.checklist || []),
    assessmentStatus: worker.assessmentStatus || 'draft',
    assessorName: (worker.assessorName || '').slice(0, 120),
    assessorEmail: (worker.assessorEmail || '').slice(0, 120),
    assessorRemarks: (worker.assessorRemarks || '').slice(0, 2000),
    evidenceRequestNote: (worker.evidenceRequestNote || '').slice(0, 1000),
    reviewedAt: worker.reviewedAt || '',
    syncState: 'synced',
    isSample: Boolean(worker.isSample),
    updatedAt: new Date(),
  };

  if (existing.length > 0) {
    await db.update(rplWorkers).set(values).where(eq(rplWorkers.id, worker.id));
  } else {
    await db.insert(rplWorkers).values({ id: worker.id, ...values });
    await db.insert(rplAuditLogs).values({
      workerId: worker.id,
      actorEmail,
      actorRole: 'worker',
      action: 'WORKER_REGISTERED',
      details: `Registered ${values.candidateName} (${values.occupation}, ${values.yearsExperience} yrs).`,
    });
  }

  return (await getWorkerById(worker.id))!;
}

export async function addEvidenceRecord(
  workerId: string,
  item: Omit<EvidenceItem, 'dbId' | 'workerId'>
): Promise<EvidenceItem> {
  await ensureRplSeeded();
  const [inserted] = await db
    .insert(rplEvidence)
    .values({
      clientId: item.id,
      workerId,
      criterionCode: (item.criterionCode || 'GENERAL').slice(0, 40),
      label: item.label.trim().slice(0, 160),
      evidenceType: item.type || 'photo',
      fileName: item.fileName.trim().slice(0, 160),
      mimeType: (item.mimeType || '').slice(0, 80),
      fileSizeBytes: Math.max(0, Number(item.fileSizeBytes) || 0),
      dataUrl: (item.dataUrl || '').slice(0, 2_500_000), // cap ~2.5MB string
      aiObservation: (item.aiObservation || '').slice(0, 1000),
      note: (item.note || '').slice(0, 800),
      capturedAt: item.capturedAt || new Date().toLocaleDateString('en-IN'),
    })
    .returning();

  await db
    .update(rplWorkers)
    .set({ updatedAt: new Date() })
    .where(eq(rplWorkers.id, workerId));

  return mapEvidenceRow(inserted);
}

export async function deleteEvidenceRecord(workerId: string, evidenceDbId: number): Promise<void> {
  await db.delete(rplEvidence).where(eq(rplEvidence.id, evidenceDbId));
  await db
    .update(rplWorkers)
    .set({ updatedAt: new Date() })
    .where(eq(rplWorkers.id, workerId));
}

export async function recordAssessorDecision(params: {
  workerId: string;
  decision: AssessmentStatus;
  assessorName: string;
  assessorEmail: string;
  assessorRemarks: string;
  evidenceRequestNote?: string;
  checklist: ChecklistEntry[];
}): Promise<WorkerRecord | null> {
  await ensureRplSeeded();
  const reviewedAt = new Date().toISOString().slice(0, 10);
  await db
    .update(rplWorkers)
    .set({
      assessmentStatus: params.decision,
      assessorName: params.assessorName.trim().slice(0, 120),
      assessorEmail: params.assessorEmail.trim().slice(0, 120),
      assessorRemarks: params.assessorRemarks.trim().slice(0, 2000),
      evidenceRequestNote: (params.evidenceRequestNote || '').trim().slice(0, 1000),
      practicalChecklistJson: JSON.stringify(params.checklist || []),
      reviewedAt,
      updatedAt: new Date(),
    })
    .where(eq(rplWorkers.id, params.workerId));

  await db.insert(rplAuditLogs).values({
    workerId: params.workerId,
    actorEmail: params.assessorEmail || 'assessor',
    actorRole: 'assessor',
    action: `ASSESSOR_${params.decision.toUpperCase()}`,
    details: `${params.assessorName} marked assessment as ${params.decision}. ${params.assessorRemarks.slice(0, 200)}`,
  });

  return getWorkerById(params.workerId);
}

export async function getAdminAnalytics(): Promise<{ stats: AdminStats; recentLogs: typeof rplAuditLogs.$inferSelect[] }> {
  const workers = await listWorkers();
  const technicalCount = workers.filter((w) => w.category === 'technical').length;
  const nonTechnicalCount = workers.length - technicalCount;
  const pendingReviews = workers.filter((w) =>
    ['draft', 'submitted', 'ai_analyzed', 'under_review'].includes(w.assessmentStatus)
  ).length;
  const evidenceRequestedCount = workers.filter((w) => w.assessmentStatus === 'evidence_requested').length;
  const approvedCount = workers.filter((w) => w.assessmentStatus === 'approved').length;
  const bridgeTrainingCount = workers.filter((w) => w.assessmentStatus === 'bridge_training').length;
  const rejectedCount = workers.filter((w) => w.assessmentStatus === 'rejected').length;
  const completedCount = approvedCount + bridgeTrainingCount + rejectedCount;
  const queuedOfflineCount = workers.filter((w) => w.syncState === 'queued_offline').length;

  const occMap = new Map<string, { occupation: string; category: WorkerCategory; count: number; approved: number }>();
  for (const w of workers) {
    const cur = occMap.get(w.occupation) || { occupation: w.occupation, category: w.category, count: 0, approved: 0 };
    cur.count += 1;
    if (w.assessmentStatus === 'approved') cur.approved += 1;
    occMap.set(w.occupation, cur);
  }

  const statusCounts = new Map<string, number>();
  for (const w of workers) {
    statusCounts.set(w.assessmentStatus, (statusCounts.get(w.assessmentStatus) || 0) + 1);
  }
  const byStatus = [
    { status: 'approved', label: 'Approved', count: approvedCount },
    { status: 'under_review', label: 'In Review', count: pendingReviews },
    { status: 'bridge_training', label: 'Training Needed', count: bridgeTrainingCount },
    { status: 'evidence_requested', label: 'More Evidence', count: evidenceRequestedCount },
    { status: 'rejected', label: 'Not Approved', count: rejectedCount },
  ].filter((x) => x.count > 0);

  const langCounts = new Map<string, number>();
  for (const w of workers) {
    langCounts.set(w.language, (langCounts.get(w.language) || 0) + 1);
  }
  const byLanguage = [
    { language: 'en', label: 'English', count: langCounts.get('en') || 0 },
    { language: 'te', label: 'Telugu', count: langCounts.get('te') || 0 },
    { language: 'hi', label: 'Hindi', count: langCounts.get('hi') || 0 },
  ];

  const recentLogs = await db
    .select()
    .from(rplAuditLogs)
    .orderBy(desc(rplAuditLogs.createdAt))
    .limit(20);

  return {
    stats: {
      totalWorkers: workers.length,
      technicalCount,
      nonTechnicalCount,
      pendingReviews,
      evidenceRequestedCount,
      completedCount,
      approvedCount,
      bridgeTrainingCount,
      rejectedCount,
      queuedOfflineCount,
      byOccupation: Array.from(occMap.values()).sort((a, b) => b.count - a.count),
      byStatus,
      byLanguage,
    },
    recentLogs,
  };
}

export async function deleteWorkerById(id: string, actorEmail: string): Promise<void> {
  await db.delete(rplWorkers).where(eq(rplWorkers.id, id));
  await db.insert(rplAuditLogs).values({
    workerId: id,
    actorEmail,
    actorRole: 'admin',
    action: 'WORKER_DELETED',
    details: `Removed worker record ${id}.`,
  });
}

// =========================================================
// Certificates (Separated from AI Assessment Reports)
// =========================================================
function mapCertificateRow(row: typeof rplCertificates.$inferSelect): CertificateRecord {
  const status: CertificateStatus =
    row.verificationStatus === 'issued' || row.verificationStatus === 'revoked'
      ? row.verificationStatus
      : 'recommended';
  return {
    id: row.id,
    certificateNumber: row.certificateNumber,
    workerId: row.workerId,
    workerName: row.workerName,
    occupation: row.occupation,
    category: (row.category === 'technical' ? 'technical' : 'non_technical') as WorkerCategory,
    title: row.title,
    competencies: safeJsonParse<string[]>(row.competenciesJson, []),
    nsqfLevel: row.nsqfLevel || undefined,
    qpCode: row.qpCode || undefined,
    issuingOrganisation: row.issuingOrganisation,
    issuingAuthority: row.issuingAuthority || undefined,
    recommendedByAssessor: row.recommendedByAssessor || undefined,
    issuedByEmail: row.issuedByEmail || undefined,
    issueDate: row.issueDate || undefined,
    verificationStatus: status,
    remarks: row.remarks || undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listCertificates(workerId?: string): Promise<CertificateRecord[]> {
  await ensureRplSeeded();
  const rows = workerId
    ? await db
        .select()
        .from(rplCertificates)
        .where(eq(rplCertificates.workerId, workerId))
        .orderBy(desc(rplCertificates.updatedAt))
    : await db.select().from(rplCertificates).orderBy(desc(rplCertificates.updatedAt));
  return rows.map(mapCertificateRow);
}

export async function verifyCertificateByNumber(
  certificateNumber: string
): Promise<Omit<CertificateRecord, 'issuedByEmail'> | null> {
  await ensureRplSeeded();
  const cleanNum = certificateNumber.trim().toUpperCase();
  if (!cleanNum) return null;
  const rows = await db
    .select()
    .from(rplCertificates)
    .where(eq(rplCertificates.certificateNumber, cleanNum))
    .limit(1);
  if (rows.length === 0) return null;
  const row = rows[0];
  // Strictly validate only officially ISSUED certificates
  if (row.verificationStatus !== 'issued') return null;
  const mapped = mapCertificateRow(row);
  // Strip private internal emails from public verification response
  const { issuedByEmail: _omit, ...publicCert } = mapped;
  return publicCert;
}

export async function recommendCertificate(params: {
  workerId: string;
  assessorName: string;
  actorEmail: string;
  remarks?: string;
}): Promise<CertificateRecord> {
  await ensureRplSeeded();
  const worker = await getWorkerById(params.workerId);
  if (!worker) throw new Error('Worker record not found.');

  const existing = await db
    .select()
    .from(rplCertificates)
    .where(eq(rplCertificates.workerId, params.workerId))
    .limit(1);

  if (existing.length > 0 && existing[0].verificationStatus === 'issued') {
    throw new Error('An official certificate has already been issued for this worker.');
  }

  const std = await getStandardByOccupation(worker.occupation);
  const comps = worker.aiAnalysis?.demonstratedCompetencies?.length
    ? worker.aiAnalysis.demonstratedCompetencies.slice(0, 6)
    : worker.selectedTasks.length > 0
      ? worker.selectedTasks.slice(0, 6)
      : std.commonTasks.slice(0, 4);

  if (existing.length > 0) {
    const [updated] = await db
      .update(rplCertificates)
      .set({
        workerName: worker.candidateName,
        occupation: worker.occupation,
        category: worker.category,
        competenciesJson: JSON.stringify(comps),
        recommendedByAssessor: params.assessorName.trim().slice(0, 120),
        remarks: (params.remarks || 'Recommended by authorised assessor for official issuance.').trim().slice(0, 600),
        verificationStatus: 'recommended',
        updatedAt: new Date(),
      })
      .where(eq(rplCertificates.id, existing[0].id))
      .returning();

    await db.insert(rplAuditLogs).values({
      workerId: worker.id,
      actorEmail: params.actorEmail,
      actorRole: 'assessor',
      action: 'CERTIFICATE_RECOMMENDED',
      details: `${params.assessorName} updated certification recommendation for ${worker.candidateName}.`,
    });
    return mapCertificateRow(updated);
  }

  const certNumber = `REC-SP-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  const [created] = await db
    .insert(rplCertificates)
    .values({
      certificateNumber: certNumber,
      workerId: worker.id,
      workerName: worker.candidateName,
      occupation: worker.occupation,
      category: worker.category,
      title: `${worker.occupation} Practical Skill Recognition Certificate`,
      competenciesJson: JSON.stringify(comps),
      nsqfLevel: '',
      qpCode: std.qpCode || std.code,
      issuingOrganisation: 'SkillPro AI · MSDE Authorised Issuing Authority',
      issuingAuthority: '',
      recommendedByAssessor: params.assessorName.trim().slice(0, 120),
      issuedByEmail: '',
      issueDate: '',
      verificationStatus: 'recommended',
      remarks: (params.remarks || 'Recommended by authorised assessor for official issuance.').trim().slice(0, 600),
    })
    .returning();

  await db.insert(rplAuditLogs).values({
    workerId: worker.id,
    actorEmail: params.actorEmail,
    actorRole: 'assessor',
    action: 'CERTIFICATE_RECOMMENDED',
    details: `${params.assessorName} recommended ${worker.candidateName} for official certification (${certNumber}).`,
  });

  return mapCertificateRow(created);
}

export async function issueCertificate(params: {
  workerId: string;
  issuingAuthority: string;
  issuingOrganisation?: string;
  nsqfLevel?: string;
  issuedByEmail: string;
  remarks?: string;
}): Promise<CertificateRecord> {
  await ensureRplSeeded();
  const worker = await getWorkerById(params.workerId);
  if (!worker) throw new Error('Worker record not found.');

  const std = await getStandardByOccupation(worker.occupation);
  const existing = await db
    .select()
    .from(rplCertificates)
    .where(eq(rplCertificates.workerId, params.workerId))
    .limit(1);

  const issueDate = new Date().toISOString().slice(0, 10);
  const comps = worker.aiAnalysis?.demonstratedCompetencies?.length
    ? worker.aiAnalysis.demonstratedCompetencies.slice(0, 6)
    : worker.selectedTasks.length > 0
      ? worker.selectedTasks.slice(0, 6)
      : std.commonTasks.slice(0, 4);
  const org = (params.issuingOrganisation || 'SkillPro AI · MSDE Authorised Issuing Authority').trim().slice(0, 160);
  const authority = params.issuingAuthority.trim().slice(0, 120);
  const verifiedLevel = (params.nsqfLevel || '').trim().slice(0, 40);
  const officialNumber =
    existing.length > 0 && existing[0].certificateNumber.startsWith('MSDE-SP-')
      ? existing[0].certificateNumber
      : `MSDE-SP-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;

  if (existing.length > 0) {
    const [updated] = await db
      .update(rplCertificates)
      .set({
        certificateNumber: officialNumber,
        workerName: worker.candidateName,
        occupation: worker.occupation,
        category: worker.category,
        competenciesJson: JSON.stringify(comps),
        nsqfLevel: verifiedLevel,
        qpCode: std.qpCode || std.code,
        issuingOrganisation: org,
        issuingAuthority: authority,
        issuedByEmail: params.issuedByEmail,
        issueDate,
        verificationStatus: 'issued',
        remarks: (params.remarks || 'Officially issued after authorised verification.').trim().slice(0, 600),
        updatedAt: new Date(),
      })
      .where(eq(rplCertificates.id, existing[0].id))
      .returning();

    await db.insert(rplAuditLogs).values({
      workerId: worker.id,
      actorEmail: params.issuedByEmail,
      actorRole: 'admin',
      action: 'CERTIFICATE_ISSUED',
      details: `Officially issued certificate ${officialNumber} to ${worker.candidateName} (${authority}).`,
    });
    return mapCertificateRow(updated);
  }

  const [created] = await db
    .insert(rplCertificates)
    .values({
      certificateNumber: officialNumber,
      workerId: worker.id,
      workerName: worker.candidateName,
      occupation: worker.occupation,
      category: worker.category,
      title: `${worker.occupation} Practical Skill Recognition Certificate`,
      competenciesJson: JSON.stringify(comps),
      nsqfLevel: verifiedLevel,
      qpCode: std.qpCode || std.code,
      issuingOrganisation: org,
      issuingAuthority: authority,
      recommendedByAssessor: worker.assessorName || '',
      issuedByEmail: params.issuedByEmail,
      issueDate,
      verificationStatus: 'issued',
      remarks: (params.remarks || 'Officially issued after authorised verification.').trim().slice(0, 600),
    })
    .returning();

  await db.insert(rplAuditLogs).values({
    workerId: worker.id,
    actorEmail: params.issuedByEmail,
    actorRole: 'admin',
    action: 'CERTIFICATE_ISSUED',
    details: `Officially issued certificate ${officialNumber} to ${worker.candidateName} (${authority}).`,
  });

  return mapCertificateRow(created);
}

export async function revokeCertificate(
  certificateNumber: string,
  actorEmail: string
): Promise<CertificateRecord | null> {
  await ensureRplSeeded();
  const cleanNum = certificateNumber.trim().toUpperCase();
  const rows = await db
    .select()
    .from(rplCertificates)
    .where(eq(rplCertificates.certificateNumber, cleanNum))
    .limit(1);
  if (rows.length === 0) return null;

  const [updated] = await db
    .update(rplCertificates)
    .set({
      verificationStatus: 'revoked',
      updatedAt: new Date(),
    })
    .where(eq(rplCertificates.id, rows[0].id))
    .returning();

  await db.insert(rplAuditLogs).values({
    workerId: rows[0].workerId,
    actorEmail,
    actorRole: 'admin',
    action: 'CERTIFICATE_REVOKED',
    details: `Revoked certificate ${cleanNum}.`,
  });

  return mapCertificateRow(updated);
}

