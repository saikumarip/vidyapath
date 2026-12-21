import { count, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  academicSessions,
  answerKeys,
  boardClasses,
  bookmarks,
  educationBoards,
  paperDownloads,
  platformItems,
  quizzes,
  resourcePdfLinks,
  samplePapers,
  streams,
  studyResources,
  subjects,
  syllabusEntries,
  uploadedPapers,
  users,
} from './schema.ts';
import { EDUCATION_BOARDS } from '../data/boardsCatalog.ts';

// =========================================================
// Board Reference Data Seeding & Public Queries
// =========================================================
export async function seedBoardCatalogData() {
  try {
    const existingBoards = await db.select({ value: count() }).from(educationBoards);
    if (Number(existingBoards[0]?.value || 0) === 0) {
      for (const b of EDUCATION_BOARDS) {
        const insertedBoards = await db
          .insert(educationBoards)
          .values({
            code: b.code,
            name: b.name,
            shortName: b.shortName,
            region: b.region,
            officialWebsite: b.officialWebsite,
            academicPortalUrl: b.academicPortalUrl,
            description: b.description,
            classesSupported: b.classesSupported.join(','),
          })
          .onConflictDoNothing()
          .returning();

        const boardRow = insertedBoards[0];
        if (!boardRow) continue;

        for (const cls of b.classesSupported) {
          await db.insert(boardClasses).values({
            boardId: boardRow.id,
            classLevel: cls,
            displayLabel:
              cls === 'Diploma'
                ? 'AP POLYCET / Diploma'
                : `Class ${cls}`,
            description: `${b.shortName} ${cls} Curriculum & Examination Resources`,
          });
        }

        for (const st of b.streamsSupported) {
          await db.insert(streams).values({
            boardId: boardRow.id,
            code: st,
            name: st,
            description: `${b.shortName} — ${st} Track`,
          });
        }

        const defaultSubjects: { cls: string; stream: string; name: string; practical: boolean }[] =
          b.code === 'CBSE'
            ? [
                { cls: '10th', stream: 'General (Class 10)', name: 'Mathematics (Standard & Basic)', practical: true },
                { cls: '10th', stream: 'General (Class 10)', name: 'Science', practical: true },
                { cls: '10th', stream: 'General (Class 10)', name: 'Social Science', practical: true },
                { cls: '10th', stream: 'General (Class 10)', name: 'English Language & Literature', practical: true },
                { cls: '10th', stream: 'General (Class 10)', name: 'Hindi Course A & B', practical: true },
                { cls: '11th', stream: 'Science', name: 'Physics', practical: true },
                { cls: '11th', stream: 'Science', name: 'Chemistry', practical: true },
                { cls: '11th', stream: 'Science', name: 'Mathematics', practical: true },
                { cls: '11th', stream: 'Science', name: 'Biology', practical: true },
                { cls: '11th', stream: 'Commerce', name: 'Accountancy', practical: true },
                { cls: '11th', stream: 'Commerce', name: 'Business Studies', practical: true },
                { cls: '11th', stream: 'Commerce', name: 'Economics', practical: true },
                { cls: '12th', stream: 'Science', name: 'Physics', practical: true },
                { cls: '12th', stream: 'Science', name: 'Chemistry', practical: true },
                { cls: '12th', stream: 'Science', name: 'Mathematics', practical: true },
                { cls: '12th', stream: 'Science', name: 'Biology', practical: true },
                { cls: '12th', stream: 'Commerce', name: 'Accountancy', practical: true },
                { cls: '12th', stream: 'Commerce', name: 'Business Studies', practical: true },
                { cls: '12th', stream: 'Commerce', name: 'Economics', practical: true },
                { cls: '12th', stream: 'Humanities', name: 'History & Political Science', practical: true },
              ]
            : b.code === 'ICSE'
              ? [
                  { cls: '10th', stream: 'Languages', name: 'English I & II (Language & Literature)', practical: true },
                  { cls: '10th', stream: 'Mathematics', name: 'Mathematics', practical: true },
                  { cls: '10th', stream: 'Science', name: 'Physics (Science Paper 1)', practical: true },
                  { cls: '10th', stream: 'Science', name: 'Chemistry (Science Paper 2)', practical: true },
                  { cls: '10th', stream: 'Science', name: 'Biology (Science Paper 3)', practical: true },
                  { cls: '10th', stream: 'Humanities', name: 'History & Civics (HCG Paper 1)', practical: true },
                  { cls: '10th', stream: 'Humanities', name: 'Geography (HCG Paper 2)', practical: true },
                  { cls: '10th', stream: 'Computer Applications', name: 'Computer Applications (Java)', practical: true },
                ]
              : b.code === 'ISC'
                ? [
                    { cls: '11th', stream: 'Science', name: 'Physics, Chemistry, Mathematics & Biology', practical: true },
                    { cls: '11th', stream: 'Commerce', name: 'Accounts, Commerce & Economics', practical: true },
                    { cls: '12th', stream: 'Science', name: 'Physics, Chemistry, Mathematics & Biology', practical: true },
                    { cls: '12th', stream: 'Commerce', name: 'Accounts, Commerce & Economics', practical: true },
                    { cls: '12th', stream: 'Humanities', name: 'History, Political Science & English', practical: true },
                  ]
                : [
                    { cls: '10th', stream: 'SSC General', name: 'Mathematics, Physical Science, Bio Science, Social, Telugu, Hindi, English', practical: false },
                    { cls: '11th', stream: 'MPC', name: 'Mathematics IA & IB, Physics, Chemistry, English', practical: false },
                    { cls: '12th', stream: 'MPC', name: 'Mathematics IIA & IIB, Physics, Chemistry, English', practical: true },
                    { cls: '12th', stream: 'BiPC', name: 'Botany, Zoology, Physics, Chemistry, English', practical: true },
                    { cls: 'Diploma', stream: 'POLYCET', name: 'Mathematics, Physics & Chemistry', practical: false },
                  ];

        for (const sub of defaultSubjects) {
          await db.insert(subjects).values({
            boardId: boardRow.id,
            classLevel: sub.cls,
            streamCode: sub.stream,
            name: sub.name,
            language: 'English',
            hasPractical: sub.practical,
          });
        }
      }
    }

    const existingSessions = await db.select({ value: count() }).from(academicSessions);
    if (Number(existingSessions[0]?.value || 0) === 0) {
      const sessions = [
        { sessionCode: '2025-26', label: 'Academic Session 2025–26 (Current)', isCurrent: true },
        { sessionCode: '2024-25', label: 'Academic Session 2024–25', isCurrent: false },
        { sessionCode: '2023-24', label: 'Academic Session 2023–24', isCurrent: false },
        { sessionCode: '2022-23', label: 'Academic Session 2022–23', isCurrent: false },
        { sessionCode: '2021-22', label: 'Academic Session 2021–22', isCurrent: false },
        { sessionCode: '2020-21', label: 'Academic Session 2020–21', isCurrent: false },
      ];
      for (const s of sessions) {
        await db.insert(academicSessions).values(s).onConflictDoNothing();
      }
    }
  } catch (error) {
    console.error('Board reference seeding note:', error);
  }
}

export async function listBoardsWithMeta() {
  const [boardsList, classesList, streamsList, sessionsList, subjectsList] = await Promise.all([
    db.select().from(educationBoards),
    db.select().from(boardClasses),
    db.select().from(streams),
    db.select().from(academicSessions),
    db.select().from(subjects),
  ]);

  return {
    boards: boardsList,
    classes: classesList,
    streams: streamsList,
    sessions: sessionsList,
    subjects: subjectsList,
  };
}

// =========================================================
// Question Papers CRUD
// =========================================================
export async function listUploadedPapersMetadata() {
  const rows = await db
    .select({
      id: uploadedPapers.id,
      title: uploadedPapers.title,
      boardCode: uploadedPapers.boardCode,
      stateName: uploadedPapers.stateName,
      folderGroup: uploadedPapers.folderGroup,
      examName: uploadedPapers.examName,
      classLevel: uploadedPapers.classLevel,
      streamOrBranch: uploadedPapers.streamOrBranch,
      year: uploadedPapers.year,
      academicSession: uploadedPapers.academicSession,
      paperType: uploadedPapers.paperType,
      paperCode: uploadedPapers.paperCode,
      shiftOrSet: uploadedPapers.shiftOrSet,
      examDate: uploadedPapers.examDate,
      subjectFocus: uploadedPapers.subjectFocus,
      medium: uploadedPapers.medium,
      examType: uploadedPapers.examType,
      totalQuestions: uploadedPapers.totalQuestions,
      duration: uploadedPapers.duration,
      fileName: uploadedPapers.fileName,
      fileSize: uploadedPapers.fileSize,
      externalPdfUrl: uploadedPapers.externalPdfUrl,
      answerKeyUrl: uploadedPapers.answerKeyUrl,
      solutionsPdfUrl: uploadedPapers.solutionsPdfUrl,
      sourceWebsite: uploadedPapers.sourceWebsite,
      sourceType: uploadedPapers.sourceType,
      uploadedByEmail: uploadedPapers.uploadedByEmail,
      createdAt: uploadedPapers.createdAt,
    })
    .from(uploadedPapers)
    .orderBy(desc(uploadedPapers.createdAt));

  return rows.map((r) => ({
    ...r,
    hasUploadedFile: Boolean(r.fileName && r.fileSize),
  }));
}

export async function getUploadedPaperPdf(id: number) {
  const rows = await db
    .select({
      id: uploadedPapers.id,
      title: uploadedPapers.title,
      fileName: uploadedPapers.fileName,
      pdfContent: uploadedPapers.pdfContent,
      externalPdfUrl: uploadedPapers.externalPdfUrl,
    })
    .from(uploadedPapers)
    .where(eq(uploadedPapers.id, id))
    .limit(1);
  return rows[0] || null;
}

export async function createUploadedPaper(payload: {
  title: string;
  boardCode?: string;
  stateName: string;
  folderGroup: string;
  examName: string;
  classLevel: string;
  streamOrBranch: string;
  year: number;
  academicSession?: string;
  paperType?: string;
  paperCode?: string;
  shiftOrSet: string;
  examDate?: string;
  subjectFocus: string;
  medium: string;
  examType: string;
  totalQuestions: number;
  duration: string;
  fileName: string;
  fileSize: string;
  pdfContent: string;
  externalPdfUrl: string;
  answerKeyUrl: string;
  solutionsPdfUrl?: string;
  sourceWebsite: string;
  sourceType: string;
  uploadedByEmail: string;
}) {
  const inserted = await db
    .insert(uploadedPapers)
    .values({
      ...payload,
      boardCode: payload.boardCode || 'AP_BOARD',
      academicSession: payload.academicSession || `${payload.year - 1}-${String(payload.year).slice(-2)}`,
      paperType: payload.paperType || 'Previous Year Paper',
      paperCode: payload.paperCode || '',
      examDate: payload.examDate || '',
      solutionsPdfUrl: payload.solutionsPdfUrl || '',
    })
    .returning({
      id: uploadedPapers.id,
      title: uploadedPapers.title,
      boardCode: uploadedPapers.boardCode,
      stateName: uploadedPapers.stateName,
      folderGroup: uploadedPapers.folderGroup,
      examName: uploadedPapers.examName,
      classLevel: uploadedPapers.classLevel,
      streamOrBranch: uploadedPapers.streamOrBranch,
      year: uploadedPapers.year,
      academicSession: uploadedPapers.academicSession,
      paperType: uploadedPapers.paperType,
      paperCode: uploadedPapers.paperCode,
      shiftOrSet: uploadedPapers.shiftOrSet,
      examDate: uploadedPapers.examDate,
      subjectFocus: uploadedPapers.subjectFocus,
      medium: uploadedPapers.medium,
      examType: uploadedPapers.examType,
      totalQuestions: uploadedPapers.totalQuestions,
      duration: uploadedPapers.duration,
      fileName: uploadedPapers.fileName,
      fileSize: uploadedPapers.fileSize,
      externalPdfUrl: uploadedPapers.externalPdfUrl,
      answerKeyUrl: uploadedPapers.answerKeyUrl,
      solutionsPdfUrl: uploadedPapers.solutionsPdfUrl,
      sourceWebsite: uploadedPapers.sourceWebsite,
      sourceType: uploadedPapers.sourceType,
      uploadedByEmail: uploadedPapers.uploadedByEmail,
      createdAt: uploadedPapers.createdAt,
    });
  return {
    ...inserted[0],
    hasUploadedFile: Boolean(inserted[0].fileName && inserted[0].fileSize),
  };
}

export async function updateUploadedPaper(
  id: number,
  payload: Partial<{
    title: string;
    boardCode: string;
    stateName: string;
    folderGroup: string;
    examName: string;
    classLevel: string;
    streamOrBranch: string;
    year: number;
    academicSession: string;
    paperType: string;
    paperCode: string;
    shiftOrSet: string;
    examDate: string;
    subjectFocus: string;
    medium: string;
    examType: string;
    totalQuestions: number;
    duration: string;
    externalPdfUrl: string;
    answerKeyUrl: string;
    solutionsPdfUrl: string;
    sourceWebsite: string;
    sourceType: string;
  }>
) {
  const updated = await db
    .update(uploadedPapers)
    .set(payload)
    .where(eq(uploadedPapers.id, id))
    .returning({
      id: uploadedPapers.id,
      title: uploadedPapers.title,
      boardCode: uploadedPapers.boardCode,
      stateName: uploadedPapers.stateName,
      folderGroup: uploadedPapers.folderGroup,
      examName: uploadedPapers.examName,
      classLevel: uploadedPapers.classLevel,
      streamOrBranch: uploadedPapers.streamOrBranch,
      year: uploadedPapers.year,
      academicSession: uploadedPapers.academicSession,
      paperType: uploadedPapers.paperType,
      paperCode: uploadedPapers.paperCode,
      shiftOrSet: uploadedPapers.shiftOrSet,
      examDate: uploadedPapers.examDate,
      subjectFocus: uploadedPapers.subjectFocus,
      medium: uploadedPapers.medium,
      examType: uploadedPapers.examType,
      totalQuestions: uploadedPapers.totalQuestions,
      duration: uploadedPapers.duration,
      fileName: uploadedPapers.fileName,
      fileSize: uploadedPapers.fileSize,
      externalPdfUrl: uploadedPapers.externalPdfUrl,
      answerKeyUrl: uploadedPapers.answerKeyUrl,
      solutionsPdfUrl: uploadedPapers.solutionsPdfUrl,
      sourceWebsite: uploadedPapers.sourceWebsite,
      sourceType: uploadedPapers.sourceType,
      uploadedByEmail: uploadedPapers.uploadedByEmail,
      createdAt: uploadedPapers.createdAt,
    });
  return updated[0]
    ? { ...updated[0], hasUploadedFile: Boolean(updated[0].fileName && updated[0].fileSize) }
    : null;
}

export async function deleteUploadedPaper(id: number) {
  const deleted = await db
    .delete(uploadedPapers)
    .where(eq(uploadedPapers.id, id))
    .returning({ id: uploadedPapers.id });
  return deleted.length > 0;
}

// =========================================================
// Study Resources CRUD
// =========================================================
export async function listStudyResourcesMetadata() {
  const rows = await db
    .select({
      id: studyResources.id,
      title: studyResources.title,
      boardCode: studyResources.boardCode,
      category: studyResources.category,
      classLevel: studyResources.classLevel,
      streamName: studyResources.streamName,
      subject: studyResources.subject,
      language: studyResources.language,
      academicSession: studyResources.academicSession,
      description: studyResources.description,
      externalUrl: studyResources.externalUrl,
      fileName: studyResources.fileName,
      fileSize: studyResources.fileSize,
      createdByEmail: studyResources.createdByEmail,
      createdAt: studyResources.createdAt,
    })
    .from(studyResources)
    .orderBy(desc(studyResources.createdAt));
  return rows.map((r) => ({
    ...r,
    hasPdf: Boolean(r.fileName && r.fileSize),
  }));
}

export async function getStudyResourcePdf(id: number) {
  const rows = await db
    .select({
      id: studyResources.id,
      title: studyResources.title,
      fileName: studyResources.fileName,
      pdfContent: studyResources.pdfContent,
    })
    .from(studyResources)
    .where(eq(studyResources.id, id))
    .limit(1);
  return rows[0] || null;
}

export async function createStudyResource(payload: {
  title: string;
  boardCode?: string;
  category: string;
  classLevel: string;
  streamName?: string;
  subject: string;
  language?: string;
  academicSession?: string;
  description: string;
  externalUrl: string;
  fileName: string;
  fileSize: string;
  pdfContent: string;
  createdByEmail: string;
}) {
  const inserted = await db
    .insert(studyResources)
    .values({
      ...payload,
      boardCode: payload.boardCode || 'ALL',
      streamName: payload.streamName || 'General',
      language: payload.language || 'English',
      academicSession: payload.academicSession || '2025-26',
    })
    .returning({
      id: studyResources.id,
      title: studyResources.title,
      boardCode: studyResources.boardCode,
      category: studyResources.category,
      classLevel: studyResources.classLevel,
      streamName: studyResources.streamName,
      subject: studyResources.subject,
      language: studyResources.language,
      academicSession: studyResources.academicSession,
      description: studyResources.description,
      externalUrl: studyResources.externalUrl,
      fileName: studyResources.fileName,
      fileSize: studyResources.fileSize,
      createdByEmail: studyResources.createdByEmail,
      createdAt: studyResources.createdAt,
    });
  return {
    ...inserted[0],
    hasPdf: Boolean(inserted[0].fileName && inserted[0].fileSize),
  };
}

export async function updateStudyResource(
  id: number,
  payload: Partial<{
    title: string;
    boardCode: string;
    category: string;
    classLevel: string;
    streamName: string;
    subject: string;
    language: string;
    academicSession: string;
    description: string;
    externalUrl: string;
  }>
) {
  const updated = await db
    .update(studyResources)
    .set(payload)
    .where(eq(studyResources.id, id))
    .returning({
      id: studyResources.id,
      title: studyResources.title,
      boardCode: studyResources.boardCode,
      category: studyResources.category,
      classLevel: studyResources.classLevel,
      streamName: studyResources.streamName,
      subject: studyResources.subject,
      language: studyResources.language,
      academicSession: studyResources.academicSession,
      description: studyResources.description,
      externalUrl: studyResources.externalUrl,
      fileName: studyResources.fileName,
      fileSize: studyResources.fileSize,
      createdByEmail: studyResources.createdByEmail,
      createdAt: studyResources.createdAt,
    });
  return updated[0]
    ? { ...updated[0], hasPdf: Boolean(updated[0].fileName && updated[0].fileSize) }
    : null;
}

export async function deleteStudyResource(id: number) {
  const deleted = await db
    .delete(studyResources)
    .where(eq(studyResources.id, id))
    .returning({ id: studyResources.id });
  return deleted.length > 0;
}

// =========================================================
// Syllabus Entries CRUD
// =========================================================
export async function listSyllabusEntries() {
  return db.select().from(syllabusEntries).orderBy(desc(syllabusEntries.createdAt));
}

export async function createSyllabusEntry(payload: {
  boardCode: string;
  classLevel: string;
  streamName: string;
  subjectName: string;
  subjectCode: string;
  academicSession: string;
  revisionYear: number;
  chaptersJson: string;
  practicalSyllabus: string;
  curriculumPdfUrl: string;
  officialWebsite: string;
  createdByEmail: string;
}) {
  const inserted = await db.insert(syllabusEntries).values(payload).returning();
  return inserted[0];
}

export async function updateSyllabusEntry(
  id: number,
  payload: Partial<{
    boardCode: string;
    classLevel: string;
    streamName: string;
    subjectName: string;
    subjectCode: string;
    academicSession: string;
    revisionYear: number;
    chaptersJson: string;
    practicalSyllabus: string;
    curriculumPdfUrl: string;
    officialWebsite: string;
  }>
) {
  const updated = await db
    .update(syllabusEntries)
    .set(payload)
    .where(eq(syllabusEntries.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteSyllabusEntry(id: number) {
  const deleted = await db
    .delete(syllabusEntries)
    .where(eq(syllabusEntries.id, id))
    .returning({ id: syllabusEntries.id });
  return deleted.length > 0;
}

// =========================================================
// Quizzes CRUD
// =========================================================
export async function listCustomQuizzes() {
  return db.select().from(quizzes).orderBy(desc(quizzes.createdAt));
}

export async function createCustomQuiz(payload: {
  boardCode: string;
  classLevel: string;
  streamName: string;
  subjectName: string;
  chapterName: string;
  title: string;
  description: string;
  sourceType: string;
  difficulty: string;
  durationMinutes: number;
  questionsJson: string;
  createdByEmail: string;
}) {
  const inserted = await db.insert(quizzes).values(payload).returning();
  return inserted[0];
}

export async function updateCustomQuiz(
  id: number,
  payload: Partial<{
    boardCode: string;
    classLevel: string;
    streamName: string;
    subjectName: string;
    chapterName: string;
    title: string;
    description: string;
    difficulty: string;
    durationMinutes: number;
    questionsJson: string;
  }>
) {
  const updated = await db
    .update(quizzes)
    .set(payload)
    .where(eq(quizzes.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteCustomQuiz(id: number) {
  const deleted = await db
    .delete(quizzes)
    .where(eq(quizzes.id, id))
    .returning({ id: quizzes.id });
  return deleted.length > 0;
}

// =========================================================
// Platform Items & Admin Overview
// =========================================================
export async function listPlatformItems(itemType?: string) {
  if (itemType) {
    return db
      .select()
      .from(platformItems)
      .where(eq(platformItems.itemType, itemType))
      .orderBy(desc(platformItems.createdAt));
  }
  return db.select().from(platformItems).orderBy(desc(platformItems.createdAt));
}

export async function createPlatformItem(payload: {
  itemType: string;
  title: string;
  subtitle: string;
  category: string;
  locationOrProvider: string;
  highlightMetric: string;
  eligibilityOrCourses: string;
  officialUrl: string;
  createdByEmail: string;
}) {
  const inserted = await db.insert(platformItems).values(payload).returning();
  return inserted[0];
}

export async function deletePlatformItem(id: number) {
  const deleted = await db
    .delete(platformItems)
    .where(eq(platformItems.id, id))
    .returning({ id: platformItems.id });
  return deleted.length > 0;
}

export async function getAdminOverviewStats() {
  const [
    [usersCount],
    [bookmarksCount],
    [downloadsCount],
    [papersCount],
    [resourcesCount],
    [platformCount],
    [syllabusCount],
    [quizzesCount],
    [sampleCount],
    [keysCount],
    [pdfLinksCount],
    recentUsers,
  ] = await Promise.all([
    db.select({ value: count() }).from(users),
    db.select({ value: count() }).from(bookmarks),
    db.select({ value: count() }).from(paperDownloads),
    db.select({ value: count() }).from(uploadedPapers),
    db.select({ value: count() }).from(studyResources),
    db.select({ value: count() }).from(platformItems),
    db.select({ value: count() }).from(syllabusEntries),
    db.select({ value: count() }).from(quizzes),
    db.select({ value: count() }).from(samplePapers),
    db.select({ value: count() }).from(answerKeys),
    db.select({ value: count() }).from(resourcePdfLinks),
    db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        role: users.role,
        educationStage: users.educationStage,
        preferredStream: users.preferredStream,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(50),
  ]);

  return {
    stats: {
      totalUsers: Number(usersCount?.value || 0),
      totalBookmarks: Number(bookmarksCount?.value || 0),
      totalDownloads: Number(downloadsCount?.value || 0),
      uploadedPapersCount: Number(papersCount?.value || 0),
      studyResourcesCount: Number(resourcesCount?.value || 0),
      platformItemsCount: Number(platformCount?.value || 0),
      syllabusEntriesCount: Number(syllabusCount?.value || 0),
      quizzesCount: Number(quizzesCount?.value || 0),
      samplePapersCount: Number(sampleCount?.value || 0),
      answerKeysCount: Number(keysCount?.value || 0),
      pdfLinksCount: Number(pdfLinksCount?.value || 0),
    },
    users: recentUsers,
  };
}

export async function updateUserRole(userId: number, role: 'student' | 'admin') {
  const updated = await db
    .update(users)
    .set({ role, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
    });
  return updated[0] || null;
}
