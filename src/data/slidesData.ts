export interface SlideMeta {
  index: number;
  id: string;
  label: string;
  title: string;
  navLabel: string;
}

export const SLIDES: SlideMeta[] = [
  {
    index: 1,
    id: 'slide-1',
    label: 'The Problem & Our Vision',
    title: 'SKILLPRO AI',
    navLabel: 'Vision',
  },
  {
    index: 2,
    id: 'slide-2',
    label: 'Our Innovative Solution',
    title: 'Introducing SKILLPRO AI',
    navLabel: 'Solution',
  },
  {
    index: 3,
    id: 'slide-3',
    label: 'How Our AI Works',
    title: 'Intelligence Behind Skill Recognition',
    navLabel: 'AI Engine',
  },
  {
    index: 4,
    id: 'slide-4',
    label: 'Technology & System Architecture',
    title: 'Technology Powering SKILLPRO AI',
    navLabel: 'Architecture',
  },
  {
    index: 5,
    id: 'slide-5',
    label: 'What Makes Us Different?',
    title: 'Beyond Traditional Skill Assessment',
    navLabel: 'Impact',
  },
  {
    index: 6,
    id: 'slide-6',
    label: 'Prototype & Future Impact',
    title: 'From Experience to Recognition',
    navLabel: 'Prototype',
  },
];

export interface SolutionModule {
  number: string;
  title: string;
  shortTitle: string;
  role: string;
  input: string;
  process: string;
  output: string;
  actor: 'Worker' | 'AI Engine' | 'Assessor' | 'System';
}

export const SOLUTION_MODULES: SolutionModule[] = [
  {
    number: '01',
    title: 'Worker Self-Declaration',
    shortTitle: 'Self-Declaration',
    role: 'Structured multilingual capture of informal work history, tools used, and practical tasks.',
    input: 'Trade background, years of field work, performed tasks, and local language voice/text notes.',
    process: 'Guided, low-literacy-friendly intake form works offline on mobile or tablet devices.',
    output: 'Standardised worker experience profile stored locally and queued for sync.',
    actor: 'Worker',
  },
  {
    number: '02',
    title: 'AI-Powered Skill Mapping',
    shortTitle: 'AI Skill Mapping',
    role: 'Links informal task descriptions directly to formal NSQF Qualification Packs and NOS units.',
    input: 'Declared tasks, equipment familiarity, and work setting details from the intake profile.',
    process: 'Text processing and similarity matching compare descriptions against structured NSQF competency descriptors.',
    output: 'Ranked Qualification Pack suggestions with matched units and reasoning cues.',
    actor: 'AI Engine',
  },
  {
    number: '03',
    title: 'Practical Skill Assessment',
    shortTitle: 'Practical Assessment',
    role: 'Guides hands-on verification using rubric-aligned checklists and field media evidence.',
    input: 'Mapped NOS checklist criteria plus captured photos or short video clips of performed tasks.',
    process: 'Consistent observation rubric logs safety practices, tool handling, and execution quality offline.',
    output: 'Evidence-linked practical observation record tied to each competency unit.',
    actor: 'Worker',
  },
  {
    number: '04',
    title: 'Assessor Dashboard',
    shortTitle: 'Assessor Dashboard',
    role: 'Equips certified human assessors with structured evidence, explainable AI cues, and review controls.',
    input: 'Matched qualification packs, rubric scores, captured media evidence, and detected skill gaps.',
    process: 'Assessor verifies evidence, adjusts criterion scores if needed, and records final judgement.',
    output: 'Human-approved assessment outcome with full audit trail and assessor remarks.',
    actor: 'Assessor',
  },
  {
    number: '05',
    title: 'Competency Report & Certification Recommendation',
    shortTitle: 'Competency Report',
    role: 'Generates an interpretable profile highlighting strengths, skill gaps, and certification pathways.',
    input: 'Assessor-verified rubric scores, evidence references, and qualification pack thresholds.',
    output: 'Printable competency report, bridge-training suggestions, and RPL certification recommendation.',
    actor: 'System',
    process: 'Consolidates verified outcomes into a transparent, shareable recognition dossier.',
  },
];

export interface AIStage {
  step: string;
  title: string;
  detail: string;
  technicalNote: string;
  exampleOutput: string;
}

export const AI_PIPELINE_STAGES: AIStage[] = [
  {
    step: '01',
    title: 'Experience & Skill Intake',
    detail: 'Worker enters informal work history, daily tasks, and tools in plain language.',
    technicalNote: 'Structured form fields + multilingual keyword normalization',
    exampleOutput: '“Residential wiring, MCB box fitting, earthing checks, fault tracing.”',
  },
  {
    step: '02',
    title: 'AI Information Processing',
    detail: 'Cleans, standardises, and extracts meaningful task entities from raw input.',
    technicalNote: 'Pandas preprocessing · TF-IDF / feature vectorisation',
    exampleOutput: 'Extracted terms: wiring layout, protection device, earthing, diagnostics.',
  },
  {
    step: '03',
    title: 'NSQF Pack Matching',
    detail: 'Aligns extracted skills with recognised NSQF Qualification Packs and NOS units.',
    technicalNote: 'Scikit-learn similarity scoring against curated QP reference library',
    exampleOutput: 'Matched pack: Domestic Electrician (NSQF Level 3 / 4 aligned units).',
  },
  {
    step: '04',
    title: 'Evidence & Checklist Evaluation',
    detail: 'Pairs captured images, videos, and practical checklist marks with each standard.',
    technicalNote: 'Rubric-mapped checklist weights linked to uploaded evidence metadata',
    exampleOutput: 'Evidence attached for circuit continuity test and PPE safety compliance.',
  },
  {
    step: '05',
    title: 'Skill Gaps & Competency Scores',
    detail: 'Generates transparent unit-level scores and flags specific bridge-training gaps.',
    technicalNote: 'Rule-based rubric aggregation with plain-language reason strings',
    exampleOutput: 'Strong: domestic wiring · Gap flagged: formal drawing interpretation.',
  },
  {
    step: '06',
    title: 'Assessor Review & Final Decision',
    detail: 'Human assessor inspects AI rationale, reviews evidence, and confirms certification.',
    technicalNote: 'Mandatory human-in-the-loop override and sign-off record',
    exampleOutput: 'Final recommendation authorised by certified assessor.',
  },
];

export interface ComparisonRow {
  dimension: string;
  before: string;
  after: string;
}

export const BEFORE_AFTER_ROWS: ComparisonRow[] = [
  {
    dimension: 'Skill Mapping',
    before: 'Manual interpretation of informal experience without structured alignment.',
    after: 'AI-assisted matching directly against NSQF Qualification Packs and NOS units.',
  },
  {
    dimension: 'Assessment Consistency',
    before: 'Scoring varies across assessors and locations with paper-based notes.',
    after: 'Standardised assessment rubrics with explainable unit-level scoring cues.',
  },
  {
    dimension: 'Field Connectivity',
    before: 'Dependent on active connectivity or delayed manual paper data re-entry.',
    after: 'Offline-first capture with automatic background synchronisation when online.',
  },
  {
    dimension: 'Evidence Traceability',
    before: 'Limited documentation verifying hands-on practical execution.',
    after: 'Structured image and video evidence directly linked to checklist criteria.',
  },
  {
    dimension: 'Feedback & Growth',
    before: 'Binary pass or fail outcome with little guidance on missing skills.',
    after: 'Clear competency profile pinpointing specific skill gaps for upskilling.',
  },
  {
    dimension: 'Language Accessibility',
    before: 'English-heavy forms create friction for informal and rural workers.',
    after: 'Multilingual, worker-friendly interface built for guided self-declaration.',
  },
];

export const UNIQUE_INNOVATIONS = [
  {
    index: '01',
    title: 'AI-Powered NSQF Matching',
    description: 'Translates unstructured job descriptions into recognised Qualification Pack units.',
  },
  {
    index: '02',
    title: 'Multilingual, Worker-Friendly UI',
    description: 'Low-friction guided inputs designed for informal workers across regions.',
  },
  {
    index: '03',
    title: 'Standardised Assessment Rubrics',
    description: 'Uniform practical checklists support fair evaluation across centres.',
  },
  {
    index: '04',
    title: 'Explainable Recommendations',
    description: 'Shows why a unit matched and what evidence supports every proposed score.',
  },
  {
    index: '05',
    title: 'Offline-First Assessment',
    description: 'Captures declarations, checklists, and media without continuous internet.',
  },
  {
    index: '06',
    title: 'Evidence-Supported Evaluation',
    description: 'Links photos and short videos directly to practical assessment checkpoints.',
  },
  {
    index: '07',
    title: 'Skill Gap Identification',
    description: 'Highlights missing competencies so workers know exactly what to learn next.',
  },
];

export const EXPECTED_IMPACTS = [
  {
    title: 'Improved Assessment Consistency',
    detail: 'Structured rubrics and shared Qualification Pack criteria help assessors apply uniform judgement.',
  },
  {
    title: 'Wider Access for Informal Workers',
    detail: 'Offline capability and simple regional-language workflows reach workers beyond urban centres.',
  },
  {
    title: 'Reduced Administrative Effort',
    detail: 'Digital declarations, evidence capture, and auto-generated reports minimise repetitive paperwork.',
  },
  {
    title: 'More Accessible Skill Recognition',
    detail: 'Connects practical, on-the-job learning to formal recognition and targeted upskilling paths.',
  },
];

export interface PrototypeStep {
  number: string;
  title: string;
  label: string;
  summary: string;
  fields: { key: string; value: string }[];
  callout: string;
}

export const PROTOTYPE_STEPS: PrototypeStep[] = [
  {
    number: '01',
    title: 'Worker Registration',
    label: 'Worker Registration',
    summary: 'Quick profile onboarding with preferred language and trade selection (initial prototype trade: Electrician).',
    fields: [
      { key: 'Candidate ID', value: 'RPL-ELC-DEMO-014' },
      { key: 'Selected Trade', value: 'Electrician (Domestic & Maintenance)' },
      { key: 'Preferred Language', value: 'Regional / Bilingual Guided Mode' },
      { key: 'Sync Mode', value: 'Offline Capture Ready' },
    ],
    callout: 'Designed for rapid intake at rural camps, workshops, or training centres.',
  },
  {
    number: '02',
    title: 'Experience Declaration',
    label: 'Experience Declaration',
    summary: 'Sample worker records hands-on electrical tasks learned informally through on-site apprenticeship.',
    fields: [
      { key: 'Work Background', value: 'Residential wiring & repair helper' },
      { key: 'Declared Tasks', value: 'Conduit wiring, switchboard assembly, MCB installation' },
      { key: 'Tools Used', value: 'Multimeter, tester, wire stripper, insulation tape' },
      { key: 'Safety Habits', value: 'Main supply isolation and insulated tool checks' },
    ],
    callout: 'Plain-language task prompts replace dense academic terminology.',
  },
  {
    number: '03',
    title: 'AI Skill Mapping',
    label: 'AI Skill Mapping',
    summary: 'Scikit-learn similarity model aligns declared tasks to structured Electrician NSQF Qualification Pack units.',
    fields: [
      { key: 'Suggested Pack', value: 'Assistant Electrician / Domestic Electrician' },
      { key: 'Strong Match', value: 'Domestic wiring & accessory installation' },
      { key: 'Strong Match', value: 'Safety practices & basic fault diagnosis' },
      { key: 'Review Needed', value: 'Formal single-line diagram reading' },
    ],
    callout: 'Every suggested mapping includes transparent keyword and task-level rationale.',
  },
  {
    number: '04',
    title: 'Practical Assessment',
    label: 'Practical Assessment',
    summary: 'Structured on-site checklist records practical performance supported by photo and short video evidence.',
    fields: [
      { key: 'Task 1 · Circuit Setup', value: 'Observed with photo evidence attached' },
      { key: 'Task 2 · Earthing Check', value: 'Observed with continuity verification clip' },
      { key: 'Task 3 · PPE & Isolation', value: 'Verified against mandatory safety rubric' },
      { key: 'Task 4 · Wiring Diagram', value: 'Flagged for short bridge training module' },
    ],
    callout: 'Offline queue preserves evidence safely until network connectivity resumes.',
  },
  {
    number: '05',
    title: 'Assessor Review',
    label: 'Assessor Review',
    summary: 'Certified assessor inspects evidence, reviews AI suggestions, and retains final decision authority.',
    fields: [
      { key: 'Role Access', value: 'Authenticated Assessor Dashboard' },
      { key: 'Evidence Check', value: 'Images, clips, and rubric notes inspected' },
      { key: 'Override Support', value: 'Assessor can adjust any unit rating' },
      { key: 'Decision Status', value: 'Pending or Approved (Interactive below)' },
    ],
    callout: 'AI supports consistency; final certification authority stays strictly human.',
  },
  {
    number: '06',
    title: 'Competency Report',
    label: 'Competency Report',
    summary: 'Generates a clear, printable dossier summarising verified strengths, skill gaps, and certification guidance.',
    fields: [
      { key: 'Core Outcome', value: 'RPL Certification Recommended (with bridge note)' },
      { key: 'Verified Units', value: 'Domestic Wiring · Safety · Fault Identification' },
      { key: 'Upskilling Focus', value: 'Blueprint & schematic symbol reading' },
      { key: 'Audit Record', value: 'Evidence index & assessor sign-off timestamp' },
    ],
    callout: 'Illustrative Electrician prototype walkthrough — no fabricated benchmark metrics.',
  },
];

export const FUTURE_TRADES = [
  'Electrician (Prototype)',
  'Plumber',
  'Mason',
  'Welder',
  'Automotive Technician',
  'Solar PV Installer',
];

export const FUTURE_LANGUAGES = [
  'English',
  'Hindi',
  'Telugu',
  'Tamil',
  'Marathi',
  'Bengali',
  'Kannada',
];
