export type PageKey =
  | 'home'
  | 'boards'
  | 'quizzes'
  | 'ai-assistant'
  | 'after-10th'
  | 'after-inter'
  | 'courses'
  | 'scholarships'
  | 'career-guidance'
  | 'exams'
  | 'papers'
  | 'resources'
  | 'colleges'
  | 'entrance-prep'
  | 'auth'
  | 'dashboard'
  | 'admin';

export type BoardCode = 'AP_BOARD' | 'CBSE' | 'ICSE' | 'ISC';

export type PaperType =
  | 'Previous Year Paper'
  | 'Master Question Paper'
  | 'Solutions Paper'
  | 'Sample Paper'
  | 'Specimen Paper'
  | 'Model Paper'
  | 'Answer Key';

export type BoardSectionTab =
  | 'overview'
  | 'syllabus'
  | 'papers'
  | 'sample-papers'
  | 'answer-keys'
  | 'study-materials'
  | 'textbooks'
  | 'quizzes';

export interface EducationBoardInfo {
  code: BoardCode;
  name: string;
  shortName: string;
  tagline: string;
  region: string;
  classesSupported: ('10th' | '11th' | '12th' | 'Diploma')[];
  streamsSupported: string[];
  officialWebsite: string;
  academicPortalUrl: string;
  secondaryPortalUrl?: string;
  secondaryPortalLabel?: string;
  description: string;
  coverageSummary: string;
}

export interface SyllabusChapter {
  unitOrChapter: string;
  topics: string[];
  subtopics?: string[];
  weightage?: string;
}

export interface BoardSyllabusItem {
  id: string;
  boardCode: BoardCode;
  boardName: string;
  classLevel: '10th' | '11th' | '12th' | 'Diploma';
  streamName: string;
  subjectCode: string;
  subjectName: string;
  academicSession: string;
  revisionYear: number;
  language?: string;
  chapters: SyllabusChapter[];
  practicalSyllabus?: string;
  curriculumPdfUrl?: string;
  curriculumPdfSource?: string;
  officialWebsite: string;
  isCustomUploaded?: boolean;
  dbId?: number;
}

export interface QuizQuestion {
  qNumber: number;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  topic?: string;
}

export interface QuizItem {
  id: string;
  boardCode: BoardCode | 'EAPCET';
  boardName: string;
  classLevel: '10th' | '11th' | '12th' | 'Diploma' | 'Entrance';
  streamName: string;
  subjectName: string;
  chapterName: string;
  title: string;
  description: string;
  sourceType: 'Board-Pattern Practice' | 'AI-Generated Practice' | 'Admin Curated' | 'Backup Question Bank';
  difficulty: 'Foundation' | 'Standard' | 'Board-Challenge';
  durationMinutes: number;
  questions: QuizQuestion[];
  linkedPaperTitle?: string;
  isCustomUploaded?: boolean;
  dbId?: number;
}

export interface QuizAttemptRecord {
  id: number;
  userId: number;
  quizId: string;
  quizTitle: string;
  boardCode: string;
  classLevel: string;
  subjectName: string;
  score: number;
  totalQuestions: number;
  accuracyPercent: number;
  sourceType: string;
  attemptedAt: string;
}

export interface TenTrack {
  id: string;
  code: string;
  title: string;
  duration: string;
  coreSubjects: string[];
  summary: string;
  eligibility: string;
  keyExams: string[];
  nextSteps: string[];
  careerOptions: string[];
}

export interface InterTrack {
  id: string;
  category: 'B.Tech' | 'Medical' | 'Degree' | 'Professional';
  title: string;
  duration: string;
  requiredStream: string;
  summary: string;
  programs: string[];
  keyExams: string[];
  careerScope: string;
}

export interface CourseItem {
  id: string;
  title: string;
  level: 'After 10th' | 'After Intermediate';
  category: 'Engineering' | 'Medical' | 'Degree' | 'Diploma' | 'Professional';
  duration: string;
  eligibility: string;
  entranceExam: string;
  feeRange: string;
  startingSalary: string;
  opportunities: string[];
  overview: string;
}

export interface ScholarshipItem {
  id: string;
  title: string;
  providerType: 'Government' | 'Private';
  provider: string;
  level: 'After 10th' | 'After Intermediate' | 'Undergraduate';
  amount: string;
  deadline: string;
  eligibility: string;
  documentsRequired: string[];
  applicationPortal: string;
  officialUrl: string;
  isCommunityAdded?: boolean;
}

export interface CareerStep {
  stage: string;
  timeframe: string;
  focus: string;
  milestones: string[];
}

export interface CareerPathway {
  id: string;
  title: string;
  entryPoint: 'After 10th' | 'After Intermediate';
  recommendedStream: string;
  targetRoles: string[];
  salaryTrajectory: string;
  summary: string;
  steps: CareerStep[];
}

export interface ExamItem {
  id: string;
  name: string;
  shortName: string;
  conductingBody: string;
  stream: string;
  level: 'National' | 'State';
  frequency: string;
  examWindow: string;
  duration: string;
  totalMarks: string;
  markingScheme: string;
  eligibility: string;
  subjects: string[];
  syllabusPdfUrl?: string;
  syllabusLabel?: string;
}

export interface SampleQuestion {
  qNumber: number;
  subject: string;
  question: string;
  options: string[];
  answer: string;
  explanation?: string;
}

export type PaperFolderGroup =
  | '10th SSC'
  | 'Intermediate'
  | 'Polytechnic'
  | 'CBSE'
  | 'ICSE'
  | 'ISC'
  | 'Entrance Exams';

export interface PaperItem {
  id: string;
  title: string;
  boardCode?: BoardCode | 'ENTRANCE';
  boardName?: string;
  stateName?: string;
  folderGroup?: PaperFolderGroup;
  examName: string;
  year: number;
  academicSession?: string;
  paperType?: PaperType;
  paperCode?: string;
  shiftOrSet: string;
  examDate?: string;
  subjectFocus: string;
  streamOrBranch?: string;
  medium?: string;
  examType?: string;
  level: '10th' | '11th' | '12th' | 'Intermediate' | 'Diploma' | 'Entrance';
  totalQuestions: number;
  duration: string;
  fileSize: string;
  pdfUrl?: string;
  viewPdfUrl?: string;
  answerKeyUrl?: string;
  solutionsUrl?: string;
  markingSchemeUrl?: string;
  sourceWebsite?: string;
  sourceType?: 'Official' | 'Third-Party Archive' | 'Admin Uploaded' | 'Practice Set';
  pageCount?: number;
  paperFormat?:
    | 'Official PDF (75 Qs)'
    | 'Practice Pack'
    | 'Board Paper Pack'
    | 'Verified Complete PDF'
    | 'Official ZIP Set Bundle'
    | 'Admin Uploaded PDF';
  availabilityStatus?: 'verified-pdf' | 'verified-pack' | 'not-verified';
  statusNote?: string;
  blueprintTopics?: string[];
  isUploaded?: boolean;
  uploadedId?: number;
  sampleQuestions: SampleQuestion[];
}

export interface StudyResourceItem {
  id: string;
  title: string;
  boardCode?: BoardCode | 'ALL';
  category:
    | 'Study Materials'
    | 'Textbooks'
    | 'Notes'
    | 'Formula Sheet'
    | 'Syllabus'
    | 'Learning Guide';
  classLevel: '10th' | '11th' | '12th' | 'Entrance';
  streamName?: string;
  subject: string;
  language?: string;
  academicSession?: string;
  description: string;
  highlights?: string[];
  pdfUrl?: string;
  externalUrl?: string;
  fileSize?: string;
  sourceWebsite?: string;
  sourceType?: 'Official' | 'Third-Party Archive' | 'Admin Uploaded';
  isUploaded?: boolean;
  uploadedId?: number;
}

export interface PlatformItemRecord {
  id: number;
  itemType: 'scholarship' | 'college' | 'announcement';
  title: string;
  subtitle: string;
  category: string;
  locationOrProvider: string;
  highlightMetric: string;
  eligibilityOrCourses: string;
  officialUrl: string;
  createdByEmail: string;
  createdAt: string;
}

export interface CollegeItem {
  id: string;
  name: string;
  city: string;
  state: string;
  institutionType: 'Government' | 'Private' | 'Central University';
  category: 'Engineering' | 'Medical' | 'Degree' | 'Polytechnic';
  nirfRank: string;
  acceptedExams: string[];
  annualFees: string;
  flagshipCourses: string[];
  website: string;
  admissionUrl: string;
  isCommunityAdded?: boolean;
}

export interface StudentProfile {
  id: number;
  uid: string;
  email: string;
  role: 'student' | 'admin';
  fullName: string;
  educationStage: string;
  preferredStream: string;
  targetExam: string;
  stateName: string;
  profileCompleted: boolean;
}

export type BookmarkItemType =
  | 'course'
  | 'scholarship'
  | 'exam'
  | 'college'
  | 'paper'
  | 'resource'
  | 'syllabus'
  | 'quiz';

export interface BookmarkItem {
  id: number;
  userId: number;
  itemType: BookmarkItemType;
  itemId: string;
  title: string;
  subtitle: string;
  createdAt: string;
}

export interface StudyGoalItem {
  id: number;
  userId: number;
  title: string;
  examTag: string;
  dueDate: string;
  completed: boolean;
  createdAt: string;
}

export interface PaperDownloadItem {
  id: number;
  userId: number;
  paperId: string;
  paperTitle: string;
  examName: string;
  downloadedAt: string;
}

export interface DashboardPayload {
  user: StudentProfile;
  bookmarks: BookmarkItem[];
  studyGoals: StudyGoalItem[];
  paperDownloads: PaperDownloadItem[];
  quizAttempts?: QuizAttemptRecord[];
}

export interface AdminOverviewPayload {
  stats: {
    totalUsers: number;
    totalBookmarks: number;
    totalDownloads: number;
    uploadedPapersCount: number;
    studyResourcesCount: number;
    platformItemsCount: number;
    syllabusEntriesCount?: number;
    quizzesCount?: number;
  };
  users: {
    id: number;
    email: string;
    fullName: string;
    role: string;
    educationStage: string;
    preferredStream: string;
    createdAt: string;
  }[];
}
