import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  role: text('role').default('student').notNull(), // 'student' | 'admin'
  fullName: text('full_name').default('').notNull(),
  educationStage: text('education_stage').default('After 10th').notNull(),
  preferredStream: text('preferred_stream').default('MPC').notNull(),
  targetExam: text('target_exam').default('JEE Main').notNull(),
  stateName: text('state_name').default('Andhra Pradesh').notNull(),
  profileCompleted: boolean('profile_completed').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const bookmarks = pgTable('bookmarks', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  itemType: text('item_type').notNull(), // 'course' | 'scholarship' | 'exam' | 'college' | 'paper' | 'resource' | 'syllabus' | 'quiz'
  itemId: text('item_id').notNull(),
  title: text('title').notNull(),
  subtitle: text('subtitle').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const studyGoals = pgTable('study_goals', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  examTag: text('exam_tag').default('General').notNull(),
  dueDate: text('due_date').default('').notNull(),
  completed: boolean('completed').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const paperDownloads = pgTable('paper_downloads', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  paperId: text('paper_id').notNull(),
  paperTitle: text('paper_title').notNull(),
  examName: text('exam_name').notNull(),
  downloadedAt: timestamp('downloaded_at').defaultNow().notNull(),
});

export const educationBoards = pgTable('education_boards', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(), // 'AP_BOARD' | 'CBSE' | 'ICSE' | 'ISC'
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  region: text('region').default('All India').notNull(),
  officialWebsite: text('official_website').notNull(),
  academicPortalUrl: text('academic_portal_url').default('').notNull(),
  description: text('description').default('').notNull(),
  classesSupported: text('classes_supported').default('10th,11th,12th').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const boardClasses = pgTable('board_classes', {
  id: serial('id').primaryKey(),
  boardId: integer('board_id')
    .references(() => educationBoards.id, { onDelete: 'cascade' })
    .notNull(),
  classLevel: text('class_level').notNull(), // '10th' | '11th' | '12th' | 'Diploma'
  displayLabel: text('display_label').notNull(),
  description: text('description').default('').notNull(),
});

export const streams = pgTable('streams', {
  id: serial('id').primaryKey(),
  boardId: integer('board_id')
    .references(() => educationBoards.id, { onDelete: 'cascade' })
    .notNull(),
  code: text('code').notNull(), // 'Science' | 'Commerce' | 'Humanities' | 'MPC' | 'BiPC' | 'CEC' | 'MEC'
  name: text('name').notNull(),
  description: text('description').default('').notNull(),
});

export const academicSessions = pgTable('academic_sessions', {
  id: serial('id').primaryKey(),
  sessionCode: text('session_code').notNull().unique(), // '2025-26' | '2024-25' | etc.
  label: text('label').notNull(),
  isCurrent: boolean('is_current').default(false).notNull(),
});

export const subjects = pgTable('subjects', {
  id: serial('id').primaryKey(),
  boardId: integer('board_id')
    .references(() => educationBoards.id, { onDelete: 'cascade' })
    .notNull(),
  classLevel: text('class_level').notNull(),
  streamCode: text('stream_code').default('General').notNull(),
  subjectCode: text('subject_code').default('').notNull(),
  name: text('name').notNull(),
  language: text('language').default('English').notNull(),
  hasPractical: boolean('has_practical').default(false).notNull(),
});

export const syllabusEntries = pgTable('syllabus_entries', {
  id: serial('id').primaryKey(),
  boardCode: text('board_code').notNull(), // 'AP_BOARD' | 'CBSE' | 'ICSE' | 'ISC'
  classLevel: text('class_level').notNull(), // '10th' | '11th' | '12th'
  streamName: text('stream_name').default('General').notNull(),
  subjectName: text('subject_name').notNull(),
  subjectCode: text('subject_code').default('').notNull(),
  academicSession: text('academic_session').default('2025-26').notNull(),
  revisionYear: integer('revision_year').default(2025).notNull(),
  chaptersJson: text('chapters_json').default('[]').notNull(),
  practicalSyllabus: text('practical_syllabus').default('').notNull(),
  curriculumPdfUrl: text('curriculum_pdf_url').default('').notNull(),
  officialWebsite: text('official_website').default('').notNull(),
  createdByEmail: text('created_by_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const uploadedPapers = pgTable('uploaded_papers', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  boardCode: text('board_code').default('AP_BOARD').notNull(), // 'AP_BOARD' | 'CBSE' | 'ICSE' | 'ISC' | 'ENTRANCE'
  stateName: text('state_name').default('Andhra Pradesh').notNull(),
  folderGroup: text('folder_group').default('10th SSC').notNull(),
  examName: text('exam_name').notNull(),
  classLevel: text('class_level').notNull(), // '10th' | '11th' | '12th' | 'Diploma' | 'Entrance'
  streamOrBranch: text('stream_or_branch').default('General').notNull(),
  year: integer('year').notNull(),
  academicSession: text('academic_session').default('2024-25').notNull(),
  paperType: text('paper_type').default('Previous Year Paper').notNull(), // 'Previous Year Paper' | 'Sample Paper' | 'Specimen Paper' | 'Model Paper'
  paperCode: text('paper_code').default('').notNull(),
  shiftOrSet: text('shift_or_set').default('').notNull(),
  examDate: text('exam_date').default('').notNull(),
  subjectFocus: text('subject_focus').notNull(),
  medium: text('medium').default('English').notNull(),
  examType: text('exam_type').default('Board Examination').notNull(),
  totalQuestions: integer('total_questions').default(75).notNull(),
  duration: text('duration').default('3 Hours').notNull(),
  fileName: text('file_name').default('').notNull(),
  fileSize: text('file_size').default('').notNull(),
  pdfContent: text('pdf_content').default('').notNull(),
  externalPdfUrl: text('external_pdf_url').default('').notNull(),
  answerKeyUrl: text('answer_key_url').default('').notNull(),
  solutionsPdfUrl: text('solutions_pdf_url').default('').notNull(),
  sourceWebsite: text('source_website').default('StudentPath Storage').notNull(),
  sourceType: text('source_type').default('Admin Uploaded').notNull(),
  uploadedByEmail: text('uploaded_by_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const samplePapers = pgTable('sample_papers', {
  id: serial('id').primaryKey(),
  boardCode: text('board_code').notNull(),
  classLevel: text('class_level').notNull(),
  streamName: text('stream_name').default('General').notNull(),
  subjectName: text('subject_name').notNull(),
  academicSession: text('academic_session').default('2025-26').notNull(),
  title: text('title').notNull(),
  paperPdfUrl: text('paper_pdf_url').notNull(),
  markingSchemeUrl: text('marking_scheme_url').default('').notNull(),
  sourceWebsite: text('source_website').default('').notNull(),
  sourceType: text('source_type').default('Official').notNull(),
  createdByEmail: text('created_by_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const answerKeys = pgTable('answer_keys', {
  id: serial('id').primaryKey(),
  boardCode: text('board_code').notNull(),
  classLevel: text('class_level').notNull(),
  subjectName: text('subject_name').notNull(),
  year: integer('year').notNull(),
  paperSet: text('paper_set').default('Official Key').notNull(),
  title: text('title').notNull(),
  answerKeyPdfUrl: text('answer_key_pdf_url').notNull(),
  sourceWebsite: text('source_website').default('').notNull(),
  sourceType: text('source_type').default('Official').notNull(),
  createdByEmail: text('created_by_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const studyResources = pgTable('study_resources', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  boardCode: text('board_code').default('ALL').notNull(),
  category: text('category').notNull(), // 'Study Materials' | 'Textbooks' | 'Notes' | 'Formula Sheet' | 'Syllabus' | 'Learning Guide'
  classLevel: text('class_level').notNull(), // '10th' | '11th' | '12th' | 'Entrance'
  streamName: text('stream_name').default('General').notNull(),
  subject: text('subject').notNull(),
  language: text('language').default('English').notNull(),
  academicSession: text('academic_session').default('2025-26').notNull(),
  description: text('description').notNull(),
  externalUrl: text('external_url').default('').notNull(),
  fileName: text('file_name').default('').notNull(),
  fileSize: text('file_size').default('').notNull(),
  pdfContent: text('pdf_content').default('').notNull(),
  createdByEmail: text('created_by_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const resourcePdfLinks = pgTable('resource_pdf_links', {
  id: serial('id').primaryKey(),
  boardCode: text('board_code').notNull(),
  classLevel: text('class_level').notNull(),
  entityType: text('entity_type').notNull(), // 'paper' | 'sample_paper' | 'answer_key' | 'syllabus' | 'textbook'
  entityId: integer('entity_id').default(0).notNull(),
  label: text('label').notNull(),
  pdfUrl: text('pdf_url').notNull(),
  sourceWebsite: text('source_website').default('').notNull(),
  sourceType: text('source_type').default('Official').notNull(),
  verified: boolean('verified').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const quizzes = pgTable('quizzes', {
  id: serial('id').primaryKey(),
  boardCode: text('board_code').notNull(), // 'AP_BOARD' | 'CBSE' | 'ICSE' | 'ISC'
  classLevel: text('class_level').notNull(), // '10th' | '11th' | '12th' | 'Diploma'
  streamName: text('stream_name').default('General').notNull(),
  subjectName: text('subject_name').notNull(),
  chapterName: text('chapter_name').default('Full Syllabus').notNull(),
  title: text('title').notNull(),
  description: text('description').default('').notNull(),
  sourceType: text('source_type').default('Admin Curated').notNull(), // 'Board-Pattern Practice' | 'AI-Generated Practice' | 'Admin Curated'
  difficulty: text('difficulty').default('Standard').notNull(),
  durationMinutes: integer('duration_minutes').default(15).notNull(),
  questionsJson: text('questions_json').default('[]').notNull(),
  createdByEmail: text('created_by_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const quizAttempts = pgTable('quiz_attempts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  quizId: text('quiz_id').notNull(),
  quizTitle: text('quiz_title').notNull(),
  boardCode: text('board_code').notNull(),
  classLevel: text('class_level').notNull(),
  subjectName: text('subject_name').notNull(),
  score: integer('score').notNull(),
  totalQuestions: integer('total_questions').notNull(),
  accuracyPercent: integer('accuracy_percent').notNull(),
  sourceType: text('source_type').default('Board-Pattern Practice').notNull(),
  attemptedAt: timestamp('attempted_at').defaultNow().notNull(),
});

export const platformItems = pgTable('platform_items', {
  id: serial('id').primaryKey(),
  itemType: text('item_type').notNull(), // 'scholarship' | 'college' | 'announcement'
  title: text('title').notNull(),
  subtitle: text('subtitle').default('').notNull(),
  category: text('category').default('').notNull(),
  locationOrProvider: text('location_or_provider').default('').notNull(),
  highlightMetric: text('highlight_metric').default('').notNull(),
  eligibilityOrCourses: text('eligibility_or_courses').default('').notNull(),
  officialUrl: text('official_url').default('').notNull(),
  createdByEmail: text('created_by_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  bookmarks: many(bookmarks),
  studyGoals: many(studyGoals),
  paperDownloads: many(paperDownloads),
  quizAttempts: many(quizAttempts),
}));

export const bookmarksRelations = relations(bookmarks, ({ one }) => ({
  user: one(users, {
    fields: [bookmarks.userId],
    references: [users.id],
  }),
}));

export const studyGoalsRelations = relations(studyGoals, ({ one }) => ({
  user: one(users, {
    fields: [studyGoals.userId],
    references: [users.id],
  }),
}));

export const paperDownloadsRelations = relations(paperDownloads, ({ one }) => ({
  user: one(users, {
    fields: [paperDownloads.userId],
    references: [users.id],
  }),
}));

export const quizAttemptsRelations = relations(quizAttempts, ({ one }) => ({
  user: one(users, {
    fields: [quizAttempts.userId],
    references: [users.id],
  }),
}));

// =========================================================
// SKILLPRO AI — RPL Assessment Platform Tables
// =========================================================

export const rplStandards = pgTable('rpl_standards', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  occupation: text('occupation').notNull().unique(),
  category: text('category').notNull(), // 'technical' | 'non_technical'
  title: text('title').notNull(),
  nsqfLevel: text('nsqf_level').notNull(),
  sector: text('sector').notNull(),
  qpCode: text('qp_code').default('').notNull(),
  description: text('description').default('').notNull(),
  unitsJson: text('units_json').default('[]').notNull(),
  commonTasksJson: text('common_tasks_json').default('[]').notNull(),
  commonToolsJson: text('common_tools_json').default('[]').notNull(),
  safetyChecksJson: text('safety_checks_json').default('[]').notNull(),
  sampleQuestionsJson: text('sample_questions_json').default('{}').notNull(),
  updatedBy: text('updated_by').default('system').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const rplWorkers = pgTable('rpl_workers', {
  id: text('id').primaryKey(),
  ownerUid: text('owner_uid').default('').notNull(),
  candidateName: text('candidate_name').notNull(),
  ageGroup: text('age_group').default('').notNull(),
  phone: text('phone').default('').notNull(),
  district: text('district').default('').notNull(),
  occupation: text('occupation').notNull(),
  occupationCustom: text('occupation_custom').default('').notNull(),
  category: text('category').notNull(), // 'technical' | 'non_technical'
  yearsExperience: integer('years_experience').default(1).notNull(),
  language: text('language').default('en').notNull(), // 'en' | 'te' | 'hi'
  workSummary: text('work_summary').default('').notNull(),
  voiceTranscript: text('voice_transcript').default('').notNull(),
  qaResponsesJson: text('qa_responses_json').default('[]').notNull(),
  selectedTasksJson: text('selected_tasks_json').default('[]').notNull(),
  selectedToolsJson: text('selected_tools_json').default('[]').notNull(),
  safetyPracticesJson: text('safety_practices_json').default('[]').notNull(),
  aiAnalysisJson: text('ai_analysis_json').default('').notNull(),
  practicalChecklistJson: text('practical_checklist_json').default('[]').notNull(),
  assessmentStatus: text('assessment_status').default('draft').notNull(),
  assessorName: text('assessor_name').default('').notNull(),
  assessorEmail: text('assessor_email').default('').notNull(),
  assessorRemarks: text('assessor_remarks').default('').notNull(),
  evidenceRequestNote: text('evidence_request_note').default('').notNull(),
  reviewedAt: text('reviewed_at').default('').notNull(),
  syncState: text('sync_state').default('synced').notNull(),
  isSample: boolean('is_sample').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const rplEvidence = pgTable('rpl_evidence', {
  id: serial('id').primaryKey(),
  clientId: text('client_id').default('').notNull(),
  workerId: text('worker_id')
    .references(() => rplWorkers.id, { onDelete: 'cascade' })
    .notNull(),
  criterionCode: text('criterion_code').default('GENERAL').notNull(),
  label: text('label').notNull(),
  evidenceType: text('evidence_type').default('photo').notNull(), // 'photo' | 'document' | 'certificate' | 'video' | 'audio'
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').default('').notNull(),
  fileSizeBytes: integer('file_size_bytes').default(0).notNull(),
  dataUrl: text('data_url').default('').notNull(),
  aiObservation: text('ai_observation').default('').notNull(),
  note: text('note').default('').notNull(),
  capturedAt: text('captured_at').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const rplAuditLogs = pgTable('rpl_audit_logs', {
  id: serial('id').primaryKey(),
  workerId: text('worker_id').default('').notNull(),
  actorEmail: text('actor_email').default('system').notNull(),
  actorRole: text('actor_role').default('system').notNull(),
  action: text('action').notNull(),
  details: text('details').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const rplWorkersRelations = relations(rplWorkers, ({ many }) => ({
  evidence: many(rplEvidence),
}));

export const rplEvidenceRelations = relations(rplEvidence, ({ one }) => ({
  worker: one(rplWorkers, {
    fields: [rplEvidence.workerId],
    references: [rplWorkers.id],
  }),
}));

export const rplCertificates = pgTable('rpl_certificates', {
  id: serial('id').primaryKey(),
  certificateNumber: text('certificate_number').notNull().unique(),
  workerId: text('worker_id')
    .references(() => rplWorkers.id, { onDelete: 'cascade' })
    .notNull(),
  workerName: text('worker_name').notNull(),
  occupation: text('occupation').notNull(),
  category: text('category').default('technical').notNull(),
  title: text('title').notNull(),
  competenciesJson: text('competencies_json').default('[]').notNull(),
  nsqfLevel: text('nsqf_level').default('').notNull(),
  qpCode: text('qp_code').default('').notNull(),
  issuingOrganisation: text('issuing_organisation').default('SkillPro AI · MSDE Authorised Partner').notNull(),
  issuingAuthority: text('issuing_authority').default('').notNull(),
  recommendedByAssessor: text('recommended_by_assessor').default('').notNull(),
  issuedByEmail: text('issued_by_email').default('').notNull(),
  issueDate: text('issue_date').default('').notNull(),
  verificationStatus: text('verification_status').default('recommended').notNull(), // 'recommended' | 'issued' | 'revoked'
  remarks: text('remarks').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const rplCertificatesRelations = relations(rplCertificates, ({ one }) => ({
  worker: one(rplWorkers, {
    fields: [rplCertificates.workerId],
    references: [rplWorkers.id],
  }),
}));
