import { auth } from './firebase';
import type {
  AdminStats,
  AiAnalysisResult,
  AssessmentStatus,
  AuditLogEntry,
  CertificateRecord,
  ChecklistEntry,
  EvidenceItem,
  QualificationStandard,
  UserRole,
  WorkerLanguage,
  WorkerRecord,
} from '../types/rpl';

async function buildHeaders(role: UserRole): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-skillpro-role': role,
  };
  try {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Optional auth; proceed smoothly in demo workspace
  }
  return headers;
}

async function handleJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchStandards(): Promise<QualificationStandard[]> {
  const res = await fetch('/api/rpl/standards');
  const data = await handleJson<{ standards: QualificationStandard[] }>(res);
  return data.standards;
}

export async function saveStandardApi(standard: QualificationStandard, role: UserRole): Promise<QualificationStandard> {
  const headers = await buildHeaders(role);
  const res = await fetch(`/api/rpl/standards/${encodeURIComponent(standard.code)}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(standard),
  });
  const data = await handleJson<{ standard: QualificationStandard }>(res);
  return data.standard;
}

export async function fetchWorkers(): Promise<WorkerRecord[]> {
  const res = await fetch('/api/rpl/workers');
  const data = await handleJson<{ workers: WorkerRecord[] }>(res);
  return data.workers;
}

export async function saveWorkerApi(worker: WorkerRecord, role: UserRole = 'worker'): Promise<WorkerRecord> {
  const headers = await buildHeaders(role);
  const res = await fetch('/api/rpl/workers', {
    method: 'POST',
    headers,
    body: JSON.stringify(worker),
  });
  const data = await handleJson<{ worker: WorkerRecord }>(res);
  return data.worker;
}

export async function deleteWorkerApi(workerId: string, role: UserRole): Promise<void> {
  const headers = await buildHeaders(role);
  const res = await fetch(`/api/rpl/workers/${encodeURIComponent(workerId)}`, {
    method: 'DELETE',
    headers,
  });
  await handleJson<{ ok: boolean }>(res);
}

export async function uploadEvidenceApi(
  workerId: string,
  item: Omit<EvidenceItem, 'dbId' | 'workerId'>,
  role: UserRole = 'worker'
): Promise<EvidenceItem> {
  const headers = await buildHeaders(role);
  const res = await fetch(`/api/rpl/workers/${encodeURIComponent(workerId)}/evidence`, {
    method: 'POST',
    headers,
    body: JSON.stringify(item),
  });
  const data = await handleJson<{ evidence: EvidenceItem }>(res);
  return data.evidence;
}

export async function deleteEvidenceApi(workerId: string, evidenceDbId: number, role: UserRole = 'worker'): Promise<void> {
  const headers = await buildHeaders(role);
  const res = await fetch(`/api/rpl/workers/${encodeURIComponent(workerId)}/evidence/${evidenceDbId}`, {
    method: 'DELETE',
    headers,
  });
  await handleJson<{ ok: boolean }>(res);
}

export async function submitAssessorDecisionApi(
  workerId: string,
  payload: {
    decision: AssessmentStatus;
    assessorName: string;
    assessorRemarks: string;
    evidenceRequestNote?: string;
    checklist: ChecklistEntry[];
  },
  role: UserRole = 'assessor'
): Promise<WorkerRecord> {
  const headers = await buildHeaders(role);
  const res = await fetch(`/api/rpl/workers/${encodeURIComponent(workerId)}/assessor-decision`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ worker: WorkerRecord }>(res);
  return data.worker;
}

export async function fetchAdminStatsApi(): Promise<{ stats: AdminStats; recentLogs: AuditLogEntry[] }> {
  const res = await fetch('/api/rpl/admin/stats');
  return handleJson<{ stats: AdminStats; recentLogs: AuditLogEntry[] }>(res);
}

export async function voiceExtractApi(
  transcript: string,
  language: WorkerLanguage
): Promise<{
  mode: 'live_ai' | 'demo_fallback';
  notice?: string;
  candidateName: string;
  occupation: string;
  category: 'technical' | 'non_technical';
  yearsExperience: number;
  language: WorkerLanguage;
  skillsDetected: string[];
  simpleReply: string;
}> {
  const res = await fetch('/api/rpl/ai/voice-extract', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript, language }),
  });
  return handleJson(res);
}

export async function fetchFollowUpQuestionsApi(payload: {
  occupation: string;
  yearsExperience: number;
  workSummary: string;
  language: WorkerLanguage;
}): Promise<{ mode: 'live_ai' | 'demo_fallback'; questions: string[] }> {
  const res = await fetch('/api/rpl/ai/followups', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function runAiAnalysisApi(payload: {
  workerId?: string;
  workerData: WorkerRecord;
}): Promise<AiAnalysisResult> {
  const res = await fetch('/api/rpl/ai/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ analysis: AiAnalysisResult }>(res);
  return data.analysis;
}

export async function sendAssistantMessageApi(payload: {
  messages: { role: 'user' | 'assistant'; text: string }[];
  language: WorkerLanguage;
  workerOccupation?: string;
}): Promise<{ mode: 'live_ai' | 'demo_fallback'; reply: string; quickReplies: string[] }> {
  const res = await fetch('/api/rpl/ai/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function fetchCertificatesApi(workerId?: string): Promise<CertificateRecord[]> {
  const qs = workerId ? `?workerId=${encodeURIComponent(workerId)}` : '';
  const res = await fetch(`/api/rpl/certificates${qs}`);
  const data = await handleJson<{ certificates: CertificateRecord[] }>(res);
  return data.certificates;
}

export async function verifyCertificatePublicApi(
  certificateNumber: string
): Promise<{ valid: boolean; certificate?: CertificateRecord; message?: string }> {
  const res = await fetch(`/api/rpl/certificates/verify/${encodeURIComponent(certificateNumber.trim())}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { valid: false, message: data?.message || 'Certificate not found or not officially issued.' };
  }
  return data;
}

export async function recommendCertificateApi(
  payload: {
    workerId: string;
    assessorName: string;
    remarks?: string;
  },
  role: UserRole = 'assessor'
): Promise<CertificateRecord> {
  const headers = await buildHeaders(role);
  const res = await fetch('/api/rpl/certificates/recommend', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ certificate: CertificateRecord }>(res);
  return data.certificate;
}

export async function issueCertificateApi(
  payload: {
    workerId: string;
    issuingAuthority: string;
    issuingOrganisation?: string;
    nsqfLevel?: string;
    remarks?: string;
  },
  role: UserRole = 'admin'
): Promise<CertificateRecord> {
  const headers = await buildHeaders(role);
  const res = await fetch('/api/rpl/certificates/issue', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ certificate: CertificateRecord }>(res);
  return data.certificate;
}

export async function revokeCertificateApi(
  certificateNumber: string,
  role: UserRole = 'admin'
): Promise<CertificateRecord> {
  const headers = await buildHeaders(role);
  const res = await fetch(`/api/rpl/certificates/${encodeURIComponent(certificateNumber)}/revoke`, {
    method: 'POST',
    headers,
  });
  const data = await handleJson<{ certificate: CertificateRecord }>(res);
  return data.certificate;
}

