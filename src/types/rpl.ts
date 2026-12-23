export type AppView =
  | 'home'
  | 'register'
  | 'occupations'
  | 'assess'
  | 'evidence'
  | 'analysis'
  | 'results'
  | 'assessor'
  | 'admin'
  | 'about'
  | 'assistant';

export type WorkerCategory = 'technical' | 'non_technical';

export type WorkerLanguage = 'en' | 'te' | 'hi';

export type UserRole = 'worker' | 'assessor' | 'admin';

export type RubricRating = 'competent' | 'developing' | 'not_observed';

export type AssessmentStatus =
  | 'draft'
  | 'submitted'
  | 'ai_analyzed'
  | 'under_review'
  | 'evidence_requested'
  | 'approved'
  | 'bridge_training'
  | 'rejected';

export type SyncState = 'synced' | 'queued_offline';

export type EvidenceType = 'photo' | 'document' | 'certificate' | 'video' | 'audio';

export interface NosUnit {
  code: string;
  title: string;
  category: 'Core Skill' | 'Safety & Hygiene' | 'Tools & Quality' | 'Documentation & Service';
  description: string;
  keywords: string[];
  requiredForCore: boolean;
  bridgeModule: string;
  weight: number; // rubric weight summing to 100
}

export interface QualificationStandard {
  id?: number;
  code: string;
  occupation: string;
  category: WorkerCategory;
  title: string;
  nsqfLevel: string;
  sector: string;
  qpCode: string;
  description: string;
  sampleQuestions: Record<WorkerLanguage, string[]>;
  commonTasks: string[];
  commonTools: string[];
  safetyChecks: string[];
  units: NosUnit[];
  updatedBy?: string;
  updatedAt?: string;
}

export interface QaResponse {
  question: string;
  answer: string;
  viaVoice?: boolean;
}

export interface EvidenceItem {
  id: string;
  dbId?: number;
  workerId?: string;
  criterionCode: string;
  label: string;
  type: EvidenceType;
  fileName: string;
  mimeType?: string;
  fileSizeBytes?: number;
  dataUrl?: string;
  note: string;
  aiObservation?: string;
  capturedAt: string;
}

export interface ChecklistEntry {
  criterionCode: string;
  unitCode: string;
  label: string;
  safetyCritical: boolean;
  rating: RubricRating;
  note: string;
}

export interface UnitRubricScore {
  unitCode: string;
  unitTitle: string;
  category: string;
  weight: number;
  score: number; // 0 to weight
  status: 'Demonstrated' | 'Partial' | 'Needs Verification';
  matchedSignals: string[];
  reason: string;
  bridgeModule: string;
}

export interface AiAnalysisResult {
  mode: 'live_ai' | 'demo_fallback';
  modelUsed: string;
  notice?: string;
  occupationUnderstood: string;
  estimatedSkillLevel: 'Beginner (Level 1-2)' | 'Intermediate (Level 3)' | 'Skilled Practitioner (Level 4)' | 'Master Practitioner (Level 5)';
  nsqfLevelSuggested: string;
  qualificationPackCode: string;
  overallRubricScore: number; // 0-100, transparent rubric-grounded
  rubricBreakdown: UnitRubricScore[];
  identifiedSkills: {
    skill: string;
    confidence: 'Strong' | 'Moderate';
    evidenceSource: string;
    explanation: string;
  }[];
  demonstratedCompetencies: string[];
  needsVerification: {
    competency: string;
    reason: string;
    suggestedEvidence: string;
  }[];
  recommendedTraining: {
    module: string;
    duration: string;
    priority: 'High' | 'Medium' | 'Optional';
    reason: string;
  }[];
  simpleSummaryEn: string;
  simpleSummaryLocalized: string;
  language: WorkerLanguage;
  evidenceFindings: string[];
  followUpQuestions?: string[];
  humanCertificationNote: string;
  analyzedAt: string;
}

export interface WorkerRecord {
  id: string;
  ownerUid?: string;
  candidateName: string;
  ageGroup?: string;
  phone?: string;
  district?: string;
  occupation: string;
  occupationCustom?: string;
  category: WorkerCategory;
  yearsExperience: number;
  language: WorkerLanguage;
  workSummary: string;
  voiceTranscript?: string;
  qaResponses: QaResponse[];
  selectedTasks: string[];
  selectedTools: string[];
  safetyPractices: string[];
  aiAnalysis?: AiAnalysisResult | null;
  checklist: ChecklistEntry[];
  evidence: EvidenceItem[];
  assessmentStatus: AssessmentStatus;
  assessorName?: string;
  assessorEmail?: string;
  assessorRemarks?: string;
  evidenceRequestNote?: string;
  reviewedAt?: string;
  syncState: SyncState;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: number;
  workerId: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  details: string;
  createdAt: string;
}

export interface AdminStats {
  totalWorkers: number;
  technicalCount: number;
  nonTechnicalCount: number;
  pendingReviews: number;
  evidenceRequestedCount: number;
  completedCount: number;
  approvedCount: number;
  bridgeTrainingCount: number;
  rejectedCount: number;
  queuedOfflineCount: number;
  byOccupation: { occupation: string; category: WorkerCategory; count: number; approved: number }[];
  byStatus: { status: string; label: string; count: number }[];
  byLanguage: { language: string; label: string; count: number }[];
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode?: 'live_ai' | 'demo_fallback';
  timestamp: string;
  suggestedQuickReplies?: string[];
}

export type CertificateStatus = 'recommended' | 'issued' | 'revoked';

export interface CertificateRecord {
  id?: number;
  certificateNumber: string;
  workerId: string;
  workerName: string;
  occupation: string;
  category: WorkerCategory;
  title: string;
  competencies: string[];
  nsqfLevel?: string;
  qpCode?: string;
  issuingOrganisation: string;
  issuingAuthority?: string;
  recommendedByAssessor?: string;
  issuedByEmail?: string;
  issueDate?: string;
  verificationStatus: CertificateStatus;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
}

