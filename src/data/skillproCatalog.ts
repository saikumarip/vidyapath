import type {
  AiAnalysisResult,
  ChecklistEntry,
  QualificationStandard,
  WorkerCategory,
  WorkerLanguage,
  WorkerRecord,
} from '../types/rpl';

export const HERO_IMAGES = {
  hero: '/src/assets/images/hero_skillpro_india_1797933250474.jpg',
  technical: '/src/assets/images/trade_technical_workshop_1797933252546.jpg',
  tailor: '/src/assets/images/trade_nontechnical_tailor_1797933252672.jpg',
  agriculture: '/src/assets/images/trade_agriculture_care_1797933251133.jpg',
  assessor: '/src/assets/images/assessor_tablet_field_1797933252209.jpg',
};

export const AGE_GROUPS = ['18–25 years', '26–35 years', '36–45 years', '46–55 years', '56+ years'];

export const LANGUAGE_OPTIONS: { code: WorkerLanguage; label: string; nativeLabel: string; speechCode: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', speechCode: 'en-IN' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', speechCode: 'te-IN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', speechCode: 'hi-IN' },
];

export const TECHNICAL_OCCUPATIONS = [
  'Electrician',
  'Plumber',
  'Carpenter',
  'Mechanic',
  'Welder',
  'Computer technician',
  'Machine operator',
  'Construction worker',
] as const;

export const NON_TECHNICAL_OCCUPATIONS = [
  'Tailor',
  'Cook',
  'Farmer',
  'Driver',
  'Housekeeping worker',
  'Beautician',
  'Sales worker',
  'Care worker',
  'Office assistant',
] as const;

export const UI_COPY: Record<
  WorkerLanguage,
  {
    brandSub: string;
    heroTitle: string;
    heroSubtitle: string;
    startBtn: string;
    speakPrompt: string;
    listening: string;
    stopListening: string;
    registerTitle: string;
    registerSub: string;
    nameLabel: string;
    namePlaceholder: string;
    ageLabel: string;
    occLabel: string;
    yearsLabel: string;
    langLabel: string;
    continueBtn: string;
    savedLocally: string;
    syncedLabel: string;
    offlineBadge: string;
    onlineBadge: string;
    technicalTitle: string;
    nonTechnicalTitle: string;
    tellWorkQuestion: string;
    uploadTitle: string;
    analyzeBtn: string;
    assistantGreeting: string;
    assistantPlaceholder: string;
    send: string;
  }
> = {
  en: {
    brandSub: 'Recognition of Prior Learning',
    heroTitle: 'Your hands already know the skill. Let us help recognise it.',
    heroSubtitle:
      'Speak or type a few words about your work. SKILLPRO AI maps your experience to NSQF standards and prepares a simple report for human assessor review.',
    startBtn: 'Start Free Assessment',
    speakPrompt: 'Tap to Speak',
    listening: 'Listening… speak clearly',
    stopListening: 'Stop Recording',
    registerTitle: 'Simple Worker Registration',
    registerSub: 'Only 4 quick details needed. You can speak instead of typing.',
    nameLabel: 'Your Name or Preferred ID',
    namePlaceholder: 'e.g. Ramesh Kumar',
    ageLabel: 'Age Group (optional)',
    occLabel: 'What work do you do?',
    yearsLabel: 'Years of Work Experience',
    langLabel: 'Preferred Language',
    continueBtn: 'Save & Continue',
    savedLocally: 'Saved on device',
    syncedLabel: 'Synced to database',
    offlineBadge: 'Offline Mode',
    onlineBadge: 'Online',
    technicalTitle: 'Technical Workers',
    nonTechnicalTitle: 'Non-Technical Workers',
    tellWorkQuestion: 'Tell us in your own words what work you can do.',
    uploadTitle: 'Add Proof of Your Work',
    analyzeBtn: 'Run AI Skill Analysis',
    assistantGreeting:
      'Welcome to SkillPro AI! I am SkillPro Assistant. What work do you do? You can type or tap the microphone to speak.',
    assistantPlaceholder: 'Type or speak in English, Telugu, or Hindi…',
    send: 'Send',
  },
  te: {
    brandSub: 'ముందస్తు అభ్యాస గుర్తింపు',
    heroTitle: 'మీ చేతులకు ఇప్పటికే నైపుణ్యం తెలుసు. దానికి గుర్తింపు ఇద్దాం.',
    heroSubtitle:
      'మీ పని గురించి కొన్ని మాటలు చెప్పండి లేదా రాయండి. SKILLPRO AI మీ అనుభవాన్ని NSQF ప్రమాణాలతో పోల్చి, మానవ అసెసర్ పరిశీలన కోసం సులభమైన నివేదికను తయారు చేస్తుంది.',
    startBtn: 'మూల్యాంకనం ప్రారంభించండి',
    speakPrompt: 'మాట్లాడటానికి నొక్కండి',
    listening: 'వింటున్నాం… స్పష్టంగా చెప్పండి',
    stopListening: 'ఆపండి',
    registerTitle: 'సులభమైన కార్మికుల నమోదు',
    registerSub: 'కేవలం 4 చిన్న వివరాలు చాలు. టైప్ చేయడానికి బదులుగా మాట్లాడవచ్చు.',
    nameLabel: 'మీ పేరు లేదా గుర్తింపు',
    namePlaceholder: 'ఉదా: రమేష్ కుమార్',
    ageLabel: 'వయస్సు (ఐచ్ఛికం)',
    occLabel: 'మీరు ఏ పని చేస్తారు?',
    yearsLabel: 'పని అనుభవం (సంవత్సరాలు)',
    langLabel: 'మీ భాష',
    continueBtn: 'సేవ్ చేసి కొనసాగండి',
    savedLocally: 'ఫోన్‌లో సేవ్ అయింది',
    syncedLabel: 'డేటాబేస్‌లో సేవ్ అయింది',
    offlineBadge: 'ఆఫ్‌లైన్ మోడ్',
    onlineBadge: 'ఆన్‌లైన్',
    technicalTitle: 'సాంకేతిక కార్మికులు (Technical)',
    nonTechnicalTitle: 'ఇతర సేవా కార్మికులు (Non-Technical)',
    tellWorkQuestion: 'మీరు చేయగల పనులను మీ సొంత మాటల్లో చెప్పండి.',
    uploadTitle: 'మీ పని ఆధారాలను జత చేయండి',
    analyzeBtn: 'AI నైపుణ్య విశ్లేషణ చేయండి',
    assistantGreeting:
      'SkillPro AIకి స్వాగతం! నేను మీ SkillPro అసిస్టెంట్. మీరు ఏ పని చేస్తారు? టైప్ చేయవచ్చు లేదా మైక్ నొక్కి చెప్పవచ్చు.',
    assistantPlaceholder: 'తెలుగు, హిందీ లేదా ఇంగ్లీష్‌లో చెప్పండి…',
    send: 'పంపు',
  },
  hi: {
    brandSub: 'पूर्व शिक्षण की पहचान',
    heroTitle: 'आपके हाथ पहले से काम जानते हैं। आइए उसे पहचान दिलाएं।',
    heroSubtitle:
      'अपने काम के बारे में कुछ शब्द बोलें या लिखें। SKILLPRO AI आपके अनुभव को NSQF मानकों से जोड़ता है और मानव परीक्षक की समीक्षा के लिए सरल रिपोर्ट बनाता है।',
    startBtn: 'मूल्यांकन शुरू करें',
    speakPrompt: 'बोलने के लिए दबाएं',
    listening: 'सुन रहे हैं… साफ-साफ बोलें',
    stopListening: 'रोकें',
    registerTitle: 'सरल कामगार पंजीकरण',
    registerSub: 'केवल 4 छोटी जानकारी चाहिए। टाइप करने की जगह बोल सकते हैं।',
    nameLabel: 'आपका नाम या पहचान',
    namePlaceholder: 'जैसे: रमेश कुमार',
    ageLabel: 'आयु वर्ग (वैकल्पिक)',
    occLabel: 'आप क्या काम करते हैं?',
    yearsLabel: 'काम का अनुभव (वर्षों में)',
    langLabel: 'पसंदीदा भाषा',
    continueBtn: 'सेव करें और आगे बढ़ें',
    savedLocally: 'डिवाइस में सेव',
    syncedLabel: 'डेटाबेस में सिंक',
    offlineBadge: 'ऑफ़लाइन मोड',
    onlineBadge: 'ऑनलाइन',
    technicalTitle: 'तकनीकी कामगार (Technical)',
    nonTechnicalTitle: 'गैर-तकनीकी कामगार (Non-Technical)',
    tellWorkQuestion: 'अपने शब्दों में बताएं कि आप कौन-कौन से काम कर सकते हैं।',
    uploadTitle: 'अपने काम के प्रमाण जोड़ें',
    analyzeBtn: 'AI कौशल विश्लेषण करें',
    assistantGreeting:
      'SkillPro AI में आपका स्वागत है! मैं SkillPro असिस्टेंट हूँ। आप क्या काम करते हैं? लिखें या माइक दबाकर बोलें।',
    assistantPlaceholder: 'हिन्दी, तेलुगु या अंग्रेज़ी में बोलें…',
    send: 'भेजें',
  },
};

export const INITIAL_STANDARDS: QualificationStandard[] = [
  // ================= TECHNICAL (8) =================
  {
    code: 'QP-ELC-DOM',
    occupation: 'Electrician',
    category: 'technical',
    title: 'Domestic Electrician (RPL Aligned)',
    nsqfLevel: 'NSQF Level 3 / 4',
    sector: 'Power & Domestic Electrical Services',
    qpCode: 'ELE/Q3101',
    description: 'House wiring, switchboards, fan/appliance installation, earthing checks, and safe electricity isolation.',
    sampleQuestions: {
      en: [
        'What electrical work can you do on your own?',
        'How do you check safety before touching wires?',
        'Which tools do you use every day?',
      ],
      te: [
        'మీరు స్వయంగా ఏ ఎలక్ట్రికల్ పనులు చేయగలరు?',
        'వైర్లను తాకే ముందు భద్రతను ఎలా తనిఖీ చేస్తారు?',
        'మీరు రోజూ ఏ పనిముట్లను ఉపయోగిస్తారు?',
      ],
      hi: [
        'आप अपने आप कौन से बिजली के काम कर सकते हैं?',
        'तार छूने से पहले आप सुरक्षा की जांच कैसे करते हैं?',
        'आप रोज़ कौन से औज़ार इस्तेमाल करते हैं?',
      ],
    },
    commonTasks: [
      'Fan installation',
      'Switch & socket fixing',
      'House wiring & conduit work',
      'MCB & distribution box fitting',
      'Inverter / stabilizer connection',
      'Earthing & grounding check',
      'Fault finding with tester/multimeter',
      'Main supply shut-off & PPE safety',
    ],
    commonTools: ['Line Tester', 'Multimeter', 'Pliers', 'Wire Stripper', 'Screwdriver Set', 'Insulation Tape', 'Drill Machine'],
    safetyChecks: ['Turn off MCB / main switch first', 'Check live wire with tester', 'Use insulated tools & gloves', 'Avoid wet hands or floors'],
    units: [
      {
        code: 'NOS-ELC-101',
        title: 'Wiring, Switches & Fixture Installation',
        category: 'Core Skill',
        description: 'Install ceiling fans, lights, switches, sockets, and domestic wiring neatly.',
        keywords: ['fan', 'switch', 'socket', 'wiring', 'wire', 'light', 'conduit', 'install', 'repair', 'mcb', 'board', 'inverter'],
        requiredForCore: true,
        bridgeModule: 'Structured conduit & DB dressing practice (2 days)',
        weight: 35,
      },
      {
        code: 'NOS-ELC-102',
        title: 'Electrical Safety & Supply Isolation',
        category: 'Safety & Hygiene',
        description: 'Isolate main supply, wear insulated PPE, and verify dead circuits before repair.',
        keywords: ['safety', 'mcb', 'off', 'isolate', 'isolation', 'glove', 'ppe', 'insulated', 'shock', 'turn off', 'shut off', 'main'],
        requiredForCore: true,
        bridgeModule: 'Electrical safety & lockout/isolation module (1 day)',
        weight: 30,
      },
      {
        code: 'NOS-ELC-103',
        title: 'Fault Checking & Earthing',
        category: 'Tools & Quality',
        description: 'Use tester/multimeter to find short circuits and verify earthing.',
        keywords: ['tester', 'multimeter', 'fault', 'earth', 'earthing', 'grounding', 'continuity', 'check', 'short', 'voltage', 'meter'],
        requiredForCore: true,
        bridgeModule: 'Multimeter diagnostics & earthing check workshop (1 day)',
        weight: 20,
      },
      {
        code: 'NOS-ELC-104',
        title: 'Simple Wiring Plans & Load Notes',
        category: 'Documentation & Service',
        description: 'Read basic wiring symbols and estimate safe wire size for home loads.',
        keywords: ['diagram', 'plan', 'drawing', 'load', 'sizing', 'bill', 'estimate', 'symbol', 'reading'],
        requiredForCore: false,
        bridgeModule: 'Easy guide to wiring diagrams & wire sizing (1 day)',
        weight: 15,
      },
    ],
  },
  {
    code: 'QP-PLM-DOM',
    occupation: 'Plumber',
    category: 'technical',
    title: 'General Plumber (RPL Aligned)',
    nsqfLevel: 'NSQF Level 3',
    sector: 'Water Management & Plumbing',
    qpCode: 'PSC/Q0104',
    description: 'Pipe fitting, leak repairs, tap and bathroom fixture installation, water tank lines, and drainage slope checks.',
    sampleQuestions: {
      en: [
        'What plumbing jobs do you handle most often?',
        'Which pipes and joints do you work with (PVC, CPVC, GI)?',
        'How do you check for leaks after finishing a repair?',
      ],
      te: [
        'మీరు ఎక్కువగా చేసే ప్లంబింగ్ పనులు ఏవి?',
        'మీరు ఏ పైపులతో (PVC, CPVC, GI) పని చేస్తారు?',
        'పని పూర్తయ్యాక లీక్ లేకుండా ఎలా తనిఖీ చేస్తారు?',
      ],
      hi: [
        'आप सबसे ज़्यादा कौन से प्लंबिंग काम करते हैं?',
        'आप किन पाइपों (PVC, CPVC, GI) पर काम करते हैं?',
        'मरम्मत के बाद लीक कैसे जांचते हैं?',
      ],
    },
    commonTasks: ['Tap & valve repair', 'Pipe cutting & joining', 'Leak fixing', 'Toilet & sink fitting', 'Water tank line connection', 'Motor pump plumbing', 'Drainage blockage clearing'],
    commonTools: ['Pipe Wrench', 'Hacksaw', 'Teflon Tape', 'Solvent Cement', 'Pipe Cutter', 'Spirit Level'],
    safetyChecks: ['Close water main before cutting', 'Wear gloves & safety glasses', 'Pressure test joints before handover'],
    units: [
      {
        code: 'NOS-PLM-101',
        title: 'Pipe Fitting & Water Supply',
        category: 'Core Skill',
        description: 'Cut, measure, thread, and join PVC/CPVC/GI pipes accurately.',
        keywords: ['pipe', 'pvc', 'cpvc', 'gi', 'joint', 'cut', 'tank', 'supply', 'pump', 'fitting', 'plumbing', 'thread'],
        requiredForCore: true,
        bridgeModule: 'Modern CPVC/PPR heat-fusion & jointing practice',
        weight: 40,
      },
      {
        code: 'NOS-PLM-102',
        title: 'Bathroom Fixtures & Leak Repair',
        category: 'Tools & Quality',
        description: 'Install taps, sinks, commodes, and fix water leaks and drainage slopes.',
        keywords: ['tap', 'leak', 'valve', 'sink', 'toilet', 'bathroom', 'drain', 'block', 'shower', 'flush', 'repair', 'teflon'],
        requiredForCore: true,
        bridgeModule: 'Concealed cistern & pressure-testing drill',
        weight: 35,
      },
      {
        code: 'NOS-PLM-103',
        title: 'Safety, Pressure Testing & Layout',
        category: 'Safety & Hygiene',
        description: 'Close main supply, test water pressure, and follow safe workplace habits.',
        keywords: ['safety', 'pressure', 'test', 'close', 'main', 'layout', 'plan', 'slope', 'level', 'gloves'],
        requiredForCore: true,
        bridgeModule: 'Pressure testing & simple plumbing layout reading',
        weight: 25,
      },
    ],
  },
  {
    code: 'QP-CRP-GEN',
    occupation: 'Carpenter',
    category: 'technical',
    title: 'Furniture & Building Carpenter',
    nsqfLevel: 'NSQF Level 3 / 4',
    sector: 'Furniture & Fittings',
    qpCode: 'FFS/Q0102',
    description: 'Measuring, cutting, joining wood/plywood, door & window fitting, cabinet assembly, and tool safety.',
    sampleQuestions: {
      en: [
        'What wooden items or repairs can you make?',
        'How do you measure and cut wood accurately?',
        'Do you use power tools like drills or cutters?',
      ],
      te: [
        'మీరు ఏ చెక్క వస్తువులు లేదా మరమ్మతులు చేయగలరు?',
        'చెక్కను సరిగ్గా కొలవడం మరియు కట్ చేయడం ఎలా చేస్తారు?',
        'డ్రిల్ లేదా కట్టర్ వంటి మెషిన్ టూల్స్ వాడతారా?',
      ],
      hi: [
        'आप लकड़ी के कौन से सामान या मरम्मत कर सकते हैं?',
        'आप लकड़ी को सही नापकर कैसे काटते हैं?',
        'क्या आप ड्रिल या कटर जैसे पावर टूल्स चलाते हैं?',
      ],
    },
    commonTasks: ['Door & frame fitting', 'Table & chair making', 'Cupboard & modular kitchen assembly', 'Lock & hinge fixing', 'Laminate / plywood cutting', 'Wood sanding & polishing'],
    commonTools: ['Measuring Tape', 'Hand Saw', 'Hammer', 'Chisel', 'Wood Plane', 'Drill Machine', 'Square Ruler'],
    safetyChecks: ['Use dust mask & eye protection', 'Clamp wood firmly before cutting', 'Keep sharp tools guarded'],
    units: [
      {
        code: 'NOS-CRP-101',
        title: 'Measuring, Cutting & Joinery',
        category: 'Core Skill',
        description: 'Cut timber/plywood to size and create strong wood joints.',
        keywords: ['wood', 'plywood', 'cut', 'measure', 'joint', 'door', 'frame', 'window', 'table', 'chair', 'furniture', 'cabinet', 'cupboard'],
        requiredForCore: true,
        bridgeModule: 'Precision joinery & modular hardware workshop',
        weight: 45,
      },
      {
        code: 'NOS-CRP-102',
        title: 'Hardware Fitting & Finishing',
        category: 'Tools & Quality',
        description: 'Install hinges, locks, laminates, and finish wood surfaces smoothly.',
        keywords: ['hinge', 'lock', 'laminate', 'polish', 'sand', 'drill', 'screw', 'finish', 'repair'],
        requiredForCore: true,
        bridgeModule: 'Soft-close hinges & clean edge-banding module',
        weight: 30,
      },
      {
        code: 'NOS-CRP-103',
        title: 'Workshop & Power Tool Safety',
        category: 'Safety & Hygiene',
        description: 'Follow safe cutting posture, dust mask usage, and blade guards.',
        keywords: ['safety', 'mask', 'goggles', 'eye', 'dust', 'clamp', 'guard', 'ppe'],
        requiredForCore: true,
        bridgeModule: 'Power tool safety & dust protection training',
        weight: 25,
      },
    ],
  },
  {
    code: 'QP-MCH-AUTO',
    occupation: 'Mechanic',
    category: 'technical',
    title: 'Two & Four-Wheeler Service Mechanic',
    nsqfLevel: 'NSQF Level 3 / 4',
    sector: 'Automotive Service',
    qpCode: 'ASC/Q1402',
    description: 'Routine vehicle servicing, oil/filter changes, brake and tyre work, battery checks, and basic engine fault diagnosis.',
    sampleQuestions: {
      en: [
        'Do you repair bikes, cars, or diesel engines?',
        'What repairs can you complete by yourself?',
        'How do you check brakes, oil, and battery safely?',
      ],
      te: [
        'మీరు బైక్‌లు, కార్లు లేదా డీజిల్ ఇంజిన్‌లు రిపేర్ చేస్తారా?',
        'మీరు ఒంటరిగా పూర్తి చేయగల మరమ్మతులు ఏవి?',
        'బ్రేక్‌లు, ఆయిల్, బ్యాటరీని సురక్షితంగా ఎలా తనిఖీ చేస్తారు?',
      ],
      hi: [
        'क्या आप बाइक, कार या डीजल इंजन की मरम्मत करते हैं?',
        'आप अकेले कौन सी मरम्मत पूरी कर सकते हैं?',
        'आप ब्रेक, ऑयल और बैटरी की जांच कैसे करते हैं?',
      ],
    },
    commonTasks: ['Oil & filter service', 'Brake pad & clutch adjustment', 'Puncture & wheel alignment', 'Spark plug & chain work', 'Battery & wiring check', 'Engine tuning & fault finding'],
    commonTools: ['Spanner Set', 'Socket Wrench', 'Jack & Stand', 'Multimeter', 'Screwdriver', 'Air Compressor'],
    safetyChecks: ['Use wheel chocks & jack stands', 'Handle hot oil carefully', 'Avoid loose clothes near moving belts'],
    units: [
      {
        code: 'NOS-MCH-101',
        title: 'Vehicle Maintenance & Servicing',
        category: 'Core Skill',
        description: 'Perform oil changes, filter replacement, chain/brake service, and wheel work.',
        keywords: ['bike', 'car', 'vehicle', 'oil', 'filter', 'brake', 'clutch', 'tyre', 'wheel', 'chain', 'service', 'engine', 'spark'],
        requiredForCore: true,
        bridgeModule: 'Modern fuel-injection (BS-VI) servicing refresher',
        weight: 45,
      },
      {
        code: 'NOS-MCH-102',
        title: 'Basic Diagnostics & Electrical Checks',
        category: 'Tools & Quality',
        description: 'Identify common engine noise, starting issues, and battery faults.',
        keywords: ['battery', 'wiring', 'start', 'fault', 'diagnos', 'tune', 'check', 'horn', 'light', 'multimeter'],
        requiredForCore: true,
        bridgeModule: 'Using OBD scanner & digital diagnostics basics',
        weight: 30,
      },
      {
        code: 'NOS-MCH-103',
        title: 'Workshop Safety & Waste Oil Handling',
        category: 'Safety & Hygiene',
        description: 'Lift vehicles safely on stands and dispose used oil/parts properly.',
        keywords: ['safety', 'jack', 'stand', 'glove', 'fire', 'waste', 'dispose', 'mask', 'ppe'],
        requiredForCore: true,
        bridgeModule: 'Workshop safety & safe hazardous fluid disposal',
        weight: 25,
      },
    ],
  },
  {
    code: 'QP-WLD-GEN',
    occupation: 'Welder',
    category: 'technical',
    title: 'Manual Metal Arc Welder',
    nsqfLevel: 'NSQF Level 3',
    sector: 'Capital Goods & Fabrication',
    qpCode: 'CSC/Q0204',
    description: 'Metal cutting, gate/grill welding, joint preparation, arc/MIG welding, and eye/fume protection.',
    sampleQuestions: {
      en: [
        'What kind of welding do you do (arc, gas, grill/gate work)?',
        'How do you prepare metal before welding?',
        'What safety gear do you wear while welding?',
      ],
      te: [
        'మీరు ఏ రకమైన వెల్డింగ్ చేస్తారు (ఆర్క్, గ్యాస్, గేట్/గ్రిల్)?',
        'వెల్డింగ్ ముందు ఇనుమును ఎలా సిద్ధం చేస్తారు?',
        'వెల్డింగ్ సమయంలో మీరు ఏ భద్రతా సామగ్రి వాడతారు?',
      ],
      hi: [
        'आप किस तरह की वेल्डिंग करते हैं (आर्क, गैस, ग्रिल/गेट)?',
        'वेल्डिंग से पहले आप धातु कैसे तैयार करते हैं?',
        'वेल्डिंग करते समय आप कौन से सुरक्षा उपकरण पहनते हैं?',
      ],
    },
    commonTasks: ['Arc welding (MMAW)', 'Gate, grill & window fabrication', 'Metal cutting & grinding', 'Tack welding & fit-up', 'Pipe or sheet joining', 'Rust cleaning & painting'],
    commonTools: ['Welding Machine', 'Angle Grinder', 'Chipping Hammer', 'Wire Brush', 'Clamps', 'Welding Helmet'],
    safetyChecks: ['Always wear dark-glass welding helmet', 'Use leather gloves & apron', 'Keep fire extinguisher & ventilation ready'],
    units: [
      {
        code: 'NOS-WLD-101',
        title: 'Metal Prep & Arc/Fabrication Welding',
        category: 'Core Skill',
        description: 'Prepare edges, tack, and weld iron/steel frames, gates, and joints strongly.',
        keywords: ['weld', 'arc', 'mig', 'tig', 'gas', 'gate', 'grill', 'metal', 'iron', 'steel', 'pipe', 'sheet', 'joint', 'fabricat'],
        requiredForCore: true,
        bridgeModule: 'Multi-position weld bead quality & defect prevention',
        weight: 45,
      },
      {
        code: 'NOS-WLD-102',
        title: 'Grinding & Joint Quality Check',
        category: 'Tools & Quality',
        description: 'Clean slag, grind smoothly, and inspect welds for cracks or gaps.',
        keywords: ['grind', 'cut', 'chip', 'brush', 'smooth', 'crack', 'inspect', 'finish', 'clean'],
        requiredForCore: true,
        bridgeModule: 'Basic visual weld inspection & measurement',
        weight: 25,
      },
      {
        code: 'NOS-WLD-103',
        title: 'Eye, Burn & Fire Safety',
        category: 'Safety & Hygiene',
        description: 'Wear welding helmet, leather gloves, apron, and ensure fume ventilation.',
        keywords: ['helmet', 'shield', 'glass', 'glove', 'apron', 'safety', 'fire', 'ventilation', 'burn', 'fume', 'ppe'],
        requiredForCore: true,
        bridgeModule: 'Arc eye protection & hot-work fire safety drill',
        weight: 30,
      },
    ],
  },
  {
    code: 'QP-CMP-TECH',
    occupation: 'Computer technician',
    category: 'technical',
    title: 'Computer Hardware & Support Technician',
    nsqfLevel: 'NSQF Level 3 / 4',
    sector: 'IT-ITeS Hardware & Networking',
    qpCode: 'ELE/Q4601',
    description: 'PC assembly, OS/software installation, printer troubleshooting, basic Wi-Fi/LAN networking, and safe ESD handling.',
    sampleQuestions: {
      en: [
        'What computer or laptop problems can you fix?',
        'Can you install Windows, drivers, or set up Wi-Fi?',
        'Do you repair printers or assemble desktop PCs?',
      ],
      te: [
        'మీరు ఏ కంప్యూటర్ లేదా ల్యాప్‌టాప్ సమస్యలను పరిష్కరించగలరు?',
        'విండోస్, డ్రైవర్లు లేదా వై-ఫై సెట్ చేయగలరా?',
        'ప్రింటర్లు రిపేర్ చేయడం లేదా డెస్క్‌టాప్ అసెంబుల్ చేయడం చేస్తారా?',
      ],
      hi: [
        'आप कंप्यूटर या लैपटॉप की कौन सी समस्याएं ठीक कर सकते हैं?',
        'क्या आप विंडोज़, ड्राइवर या वाई-फाई सेट कर सकते हैं?',
        'क्या आप प्रिंटर रिपेयर या डेस्कटॉप असेंबल करते हैं?',
      ],
    },
    commonTasks: ['Windows & app installation', 'RAM / SSD / hard disk upgrade', 'Desktop PC assembly', 'Laptop cleaning & thermal check', 'Printer & scanner setup', 'Wi-Fi & LAN cable crimping', 'Virus removal & backup'],
    commonTools: ['Precision Screwdriver Kit', 'LAN Crimper', 'USB Boot Drive', 'Cable Tester', 'Anti-static Mat', 'Blower'],
    safetyChecks: ['Unplug power before opening PC', 'Discharge static electricity (ESD)', 'Take customer data backup first'],
    units: [
      {
        code: 'NOS-CMP-101',
        title: 'Hardware Assembly & Upgrades',
        category: 'Core Skill',
        description: 'Open, clean, assemble, and upgrade RAM, SSD, motherboard, and power units.',
        keywords: ['hardware', 'ram', 'ssd', 'hard disk', 'pc', 'desktop', 'laptop', 'assemble', 'motherboard', 'power', 'clean', 'repair', 'part'],
        requiredForCore: true,
        bridgeModule: 'Chip-level diagnostic basics & ESD handling',
        weight: 40,
      },
      {
        code: 'NOS-CMP-102',
        title: 'Software, OS & Network Setup',
        category: 'Tools & Quality',
        description: 'Install OS, drivers, antivirus, printers, and configure Wi-Fi/LAN.',
        keywords: ['windows', 'install', 'software', 'driver', 'format', 'virus', 'wifi', 'lan', 'network', 'printer', 'router', 'backup', 'internet'],
        requiredForCore: true,
        bridgeModule: 'Network security basics & cloud backup guide',
        weight: 35,
      },
      {
        code: 'NOS-CMP-103',
        title: 'Electrical, ESD & Data Privacy Safety',
        category: 'Safety & Hygiene',
        description: 'Protect hardware from static shock and protect user files and privacy.',
        keywords: ['backup', 'privacy', 'unplug', 'static', 'esd', 'safety', 'password', 'data'],
        requiredForCore: true,
        bridgeModule: 'Customer data privacy & safe e-waste disposal',
        weight: 25,
      },
    ],
  },
  {
    code: 'QP-MAC-OP',
    occupation: 'Machine operator',
    category: 'technical',
    title: 'Production / CNC Machine Operator',
    nsqfLevel: 'NSQF Level 3',
    sector: 'Manufacturing & Engineering',
    qpCode: 'CSC/Q0108',
    description: 'Operating factory/workshop machines safely, reading basic settings, checking finished part quality, and routine cleaning.',
    sampleQuestions: {
      en: [
        'Which machines have you operated in your factory or shop?',
        'How do you check if the finished part is correct?',
        'What do you do if a machine makes a strange sound or stops?',
      ],
      te: [
        'మీరు ఫ్యాక్టరీలో ఏ మెషిన్లను నడిపారు?',
        'తయారైన వస్తువు సరిగ్గా ఉందో లేదో ఎలా చెక్ చేస్తారు?',
        'మెషిన్ ఆగిపోతే లేదా వింత శబ్దం వస్తే ఏమి చేస్తారు?',
      ],
      hi: [
        'आपने फैक्ट्री या दुकान में कौन सी मशीनें चलाई हैं?',
        'तैयार सामान सही है या नहीं, आप कैसे जांचते हैं?',
        'अगर मशीन रुक जाए या अजीब आवाज़ करे तो क्या करते हैं?',
      ],
    },
    commonTasks: ['Machine startup & shutdown', 'Loading raw materials', 'Basic speed & dial settings', 'Measuring part size (Vernier/gauge)', 'Daily oiling & cleaning', 'Emergency stop & fault reporting'],
    commonTools: ['Vernier Caliper', 'Micrometer', 'Measuring Tape', 'Oil Can', 'Cleaning Brush', 'Safety Gloves'],
    safetyChecks: ['Know emergency stop button', 'Keep guards closed while running', 'Wear earplugs, shoes & fitted clothing'],
    units: [
      {
        code: 'NOS-MAC-101',
        title: 'Machine Operation & Setting',
        category: 'Core Skill',
        description: 'Start, load, monitor, and stop industrial or workshop machines accurately.',
        keywords: ['machine', 'operate', 'operator', 'cnc', 'lathe', 'press', 'stitch', 'pack', 'load', 'factory', 'production', 'setting', 'run'],
        requiredForCore: true,
        bridgeModule: 'Digital machine panel controls & basic changeover',
        weight: 45,
      },
      {
        code: 'NOS-MAC-102',
        title: 'Quality Check & Basic Maintenance',
        category: 'Tools & Quality',
        description: 'Check part dimensions, spot defects, oil, and clean machines daily.',
        keywords: ['quality', 'measure', 'gauge', 'vernier', 'defect', 'oil', 'clean', 'maintenance', 'check'],
        requiredForCore: true,
        bridgeModule: 'Basic quality inspection logs & 5S workplace habits',
        weight: 30,
      },
      {
        code: 'NOS-MAC-103',
        title: 'Emergency Stop & Factory Safety',
        category: 'Safety & Hygiene',
        description: 'Use safety guards, wear PPE, and press emergency stop correctly.',
        keywords: ['safety', 'stop', 'emergency', 'guard', 'ppe', 'shoe', 'helmet', 'ear', 'report'],
        requiredForCore: true,
        bridgeModule: 'Lockout-tagout & machine guarding safety module',
        weight: 25,
      },
    ],
  },
  {
    code: 'QP-CON-WRK',
    occupation: 'Construction worker',
    category: 'technical',
    title: 'General Construction & Masonry Worker',
    nsqfLevel: 'NSQF Level 2 / 3',
    sector: 'Construction',
    qpCode: 'CON/Q0103',
    description: 'Brick/block laying, cement mixing, plastering, levelling, bar bending basics, and site/scaffolding safety.',
    sampleQuestions: {
      en: [
        'What building work do you do (brickwork, plaster, tile, concrete)?',
        'How do you check that a wall is straight and level?',
        'What safety gear do you wear on a construction site?',
      ],
      te: [
        'మీరు ఏ నిర్మాణ పనులు చేస్తారు (ఇటుకలు, ప్లాస్టరింగ్, టైల్స్, కాంక్రీట్)?',
        'గోడ సూటిగా, సమంగా ఉందో లేదో ఎలా చెక్ చేస్తారు?',
        'పని స్థలంలో మీరు ఏ భద్రతా సామగ్రి వాడతారు?',
      ],
      hi: [
        'आप निर्माण का कौन सा काम करते हैं (ईंट, प्लास्टर, टाइल, कंक्रीट)?',
        'आप दीवार सीधी और समतल है या नहीं, कैसे जांचते हैं?',
        'साइट पर आप कौन से सुरक्षा उपकरण पहनते हैं?',
      ],
    },
    commonTasks: ['Cement & sand mortar mixing', 'Brick & block laying', 'Wall plastering', 'Water curing', 'Level & plumb checking', 'Tile laying & flooring', 'Safe scaffolding work'],
    commonTools: ['Trowel', 'Plumb Bob', 'Spirit Level', 'Measuring Tape', 'Shovel', 'Wooden Float'],
    safetyChecks: ['Wear helmet & safety boots', 'Use safety belt at heights', 'Check scaffolding stability before climbing'],
    units: [
      {
        code: 'NOS-CON-101',
        title: 'Masonry, Mixing & Plastering',
        category: 'Core Skill',
        description: 'Mix cement mortar correctly, lay bricks/blocks, and finish plaster smoothly.',
        keywords: ['brick', 'block', 'cement', 'concrete', 'mortar', 'mix', 'plaster', 'wall', 'tile', 'floor', 'build', 'construction', 'mason', 'curing'],
        requiredForCore: true,
        bridgeModule: 'Standardised cement-sand ratio & modern AAC block laying',
        weight: 45,
      },
      {
        code: 'NOS-CON-102',
        title: 'Alignment, Plumb & Level Checks',
        category: 'Tools & Quality',
        description: 'Keep walls, floors, and corners straight using plumb bob and level.',
        keywords: ['level', 'plumb', 'straight', 'measure', 'tape', 'square', 'align', 'trowel', 'finish'],
        requiredForCore: true,
        bridgeModule: 'Simple building drawing reading & level accuracy',
        weight: 25,
      },
      {
        code: 'NOS-CON-103',
        title: 'Site, Height & PPE Safety',
        category: 'Safety & Hygiene',
        description: 'Wear helmet, boots, gloves, and follow safe scaffolding practices.',
        keywords: ['helmet', 'boot', 'belt', 'height', 'scaffold', 'safety', 'ppe', 'glove', 'mask'],
        requiredForCore: true,
        bridgeModule: 'Working at heights & scaffolding safety briefing',
        weight: 30,
      },
    ],
  },

  // ================= NON-TECHNICAL (9) =================
  {
    code: 'QP-TLR-GEN',
    occupation: 'Tailor',
    category: 'non_technical',
    title: 'Self-Employed Tailor (RPL Aligned)',
    nsqfLevel: 'NSQF Level 3 / 4',
    sector: 'Apparel & Home Furnishing',
    qpCode: 'AMH/Q1947',
    description: 'Taking body measurements, cutting fabric patterns, stitching shirts, pants, blouses, dresses, and garment finishing.',
    sampleQuestions: {
      en: [
        'What type of clothes can you stitch?',
        'Can you take measurements and cut cloth on your own?',
        'Can you use a regular sewing machine or interlock/overlock machine?',
      ],
      te: [
        'మీరు ఎలాంటి బట్టలు కుట్టగలరు?',
        'మీరు స్వయంగా కొలతలు తీసుకుని గుడ్డ కట్ చేయగలరా?',
        'సాధారణ మిషన్ లేదా ఓవర్‌లాక్ మిషన్ వాడగలరా?',
      ],
      hi: [
        'आप किस तरह के कपड़े सिल सकते हैं?',
        'क्या आप खुद नाप लेकर कपड़ा काट सकते हैं?',
        'क्या आप साधारण सिलाई या ओवरलॉक मशीन चलाते हैं?',
      ],
    },
    commonTasks: ['Body measurement taking', 'Pattern marking & cutting', 'Shirt & pant stitching', 'Blouse / salwar / dress stitching', 'Alterations & repairs', 'Zipper & button fixing', 'Ironing & final finishing'],
    commonTools: ['Sewing Machine', 'Measuring Tape', 'Tailoring Scissors', 'Chalk', 'Pins & Needles', 'Overlock Machine', 'Steam Iron'],
    safetyChecks: ['Keep fingers clear of needle guard', 'Switch off motor while threading', 'Store sharp scissors safely'],
    units: [
      {
        code: 'NOS-TLR-101',
        title: 'Measurements & Fabric Cutting',
        category: 'Core Skill',
        description: 'Take accurate body measurements and cut cloth neatly with minimal waste.',
        keywords: ['measure', 'cut', 'cloth', 'fabric', 'pattern', 'size', 'chalk', 'mark', 'fitting'],
        requiredForCore: true,
        bridgeModule: 'Standard size charts & zero-waste cutting layout (1 day)',
        weight: 30,
      },
      {
        code: 'NOS-TLR-102',
        title: 'Garment Stitching & Machine Handling',
        category: 'Core Skill',
        description: 'Stitch shirts, pants, blouses, dresses, and alterations neatly.',
        keywords: ['shirt', 'pant', 'dress', 'blouse', 'salwar', 'saree', 'kurta', 'stitch', 'sew', 'sewing', 'machine', 'alter', 'repair', 'zip', 'button', 'clothes'],
        requiredForCore: true,
        bridgeModule: 'Overlock finishing & collar/cuff precision module (2 days)',
        weight: 45,
      },
      {
        code: 'NOS-TLR-103',
        title: 'Finishing, Quality & Needle Safety',
        category: 'Safety & Hygiene',
        description: 'Trim loose threads, press neatly, and operate sewing machine safely.',
        keywords: ['iron', 'press', 'finish', 'quality', 'thread', 'check', 'safety', 'needle', 'clean', 'switch off'],
        requiredForCore: true,
        bridgeModule: 'Garment quality check & machine maintenance basics',
        weight: 25,
      },
    ],
  },
  {
    code: 'QP-CK-GEN',
    occupation: 'Cook',
    category: 'non_technical',
    title: 'Multi-Cuisine / Home & Catering Cook',
    nsqfLevel: 'NSQF Level 3',
    sector: 'Tourism & Hospitality',
    qpCode: 'THC/Q3006',
    description: 'Ingredient preparation, safe cooking of meals, portion planning, kitchen hygiene, and gas/fire safety.',
    sampleQuestions: {
      en: [
        'What kinds of meals do you cook (home food, South/North Indian, catering)?',
        'For how many people can you cook at once?',
        'How do you keep your kitchen and food clean and safe?',
      ],
      te: [
        'మీరు ఏ రకమైన వంటలు చేస్తారు (ఇంటి వంట, టిఫిన్స్, క్యాటరింగ్)?',
        'ఒకసారి ఎంత మందికి వంట చేయగలరు?',
        'వంటగదిని మరియు ఆహారాన్ని శుభ్రంగా ఎలా ఉంచుతారు?',
      ],
      hi: [
        'आप किस तरह का खाना बनाते हैं (घरेलू, टिफिन, कैटरिंग)?',
        'एक बार में कितने लोगों का खाना बना सकते हैं?',
        'आप रसोई और खाने को साफ व सुरक्षित कैसे रखते हैं?',
      ],
    },
    commonTasks: ['Vegetable & spice prep', 'Daily meals (rice, dal, curries, roti)', 'Breakfast / tiffin items', 'Bulk / catering cooking', 'Food storage & hygiene', 'Kitchen & stove cleaning'],
    commonTools: ['Gas Stove', 'Pressure Cooker', 'Mixer Grinder', 'Knives & Chopping Board', 'Ladles & Pans', 'Measuring Cups'],
    safetyChecks: ['Wash hands & wear apron/hairnet', 'Turn off gas knob after cooking', 'Keep raw and cooked food separate'],
    units: [
      {
        code: 'NOS-CK-101',
        title: 'Food Preparation & Cooking Skills',
        category: 'Core Skill',
        description: 'Prepare fresh ingredients and cook balanced, tasty dishes consistently.',
        keywords: ['cook', 'food', 'meal', 'curry', 'rice', 'roti', 'dal', 'tiffin', 'breakfast', 'biryani', 'catering', 'chop', 'spice', 'dish', 'kitchen'],
        requiredForCore: true,
        bridgeModule: 'Standardized recipe sizing & healthy oil-use guide',
        weight: 45,
      },
      {
        code: 'NOS-CK-102',
        title: 'Food Hygiene & Safe Storage',
        category: 'Safety & Hygiene',
        description: 'Maintain handwashing, clean surfaces, fresh storage, and pest-free kitchen.',
        keywords: ['clean', 'hygiene', 'wash', 'fresh', 'fridge', 'store', 'cover', 'water', 'apron', 'cap', 'separate'],
        requiredForCore: true,
        bridgeModule: 'FSSAI basic food safety & hygiene orientation',
        weight: 35,
      },
      {
        code: 'NOS-CK-103',
        title: 'Gas, Knife & Fire Safety',
        category: 'Tools & Quality',
        description: 'Handle hot vessels, knives, and LPG cylinders safely.',
        keywords: ['gas', 'lpg', 'cylinder', 'fire', 'burn', 'knife', 'safety', 'off', 'leak'],
        requiredForCore: true,
        bridgeModule: 'Kitchen fire extinguisher & LPG safety check',
        weight: 20,
      },
    ],
  },
  {
    code: 'QP-FRM-GEN',
    occupation: 'Farmer',
    category: 'non_technical',
    title: 'Skilled Agricultural & Crop Worker',
    nsqfLevel: 'NSQF Level 3',
    sector: 'Agriculture',
    qpCode: 'AGR/Q0101',
    description: 'Soil preparation, sowing, irrigation, organic/fertilizer care, pest observation, harvesting, and safe sprayer use.',
    sampleQuestions: {
      en: [
        'Which crops do you grow and take care of?',
        'How do you water the crops and handle pests?',
        'Do you use farm machines or sprayers safely?',
      ],
      te: [
        'మీరు ఏ పంటలు పండిస్తారు?',
        'పంటలకు నీరు ఎలా పెడతారు మరియు పురుగులను ఎలా నియంత్రిస్తారు?',
        'మీరు వ్యవసాయ యంత్రాలు లేదా స్ప్రేయర్లను సురక్షితంగా వాడతారా?',
      ],
      hi: [
        'आप कौन सी फसलें उगाते हैं?',
        'आप सिंचाई और कीट नियंत्रण कैसे करते हैं?',
        'क्या आप कृषि मशीन या स्प्रेयर सुरक्षित तरीके से चलाते हैं?',
      ],
    },
    commonTasks: ['Soil prep & sowing', 'Drip / canal irrigation', 'Fertilizer & compost care', 'Pest & disease observation', 'Harvesting & grading', 'Safe spraying & storage'],
    commonTools: ['Sprayer', 'Spade / Hoe', 'Sickle', 'Drip Irrigation Valve', 'Tractor / Tiller', 'Moisture Meter'],
    safetyChecks: ['Wear mask & gloves while spraying', 'Wash hands after handling inputs', 'Store seeds & chemicals away from children'],
    units: [
      {
        code: 'NOS-FRM-101',
        title: 'Crop Cultivation & Irrigation',
        category: 'Core Skill',
        description: 'Prepare land, sow seeds, manage water, and harvest crops cleanly.',
        keywords: ['crop', 'soil', 'seed', 'sow', 'plant', 'farm', 'rice', 'paddy', 'wheat', 'cotton', 'vegetable', 'drip', 'water', 'irrigat', 'harvest'],
        requiredForCore: true,
        bridgeModule: 'Smart drip irrigation & soil health card guide',
        weight: 45,
      },
      {
        code: 'NOS-FRM-102',
        title: 'Nutrient Care & Pest Observation',
        category: 'Tools & Quality',
        description: 'Apply compost/fertilizer properly and spot early pest damage.',
        keywords: ['fertilizer', 'compost', 'organic', 'manure', 'pest', 'insect', 'disease', 'spray', 'yield', 'grade', 'store'],
        requiredForCore: true,
        bridgeModule: 'Integrated pest management & organic compost basics',
        weight: 30,
      },
      {
        code: 'NOS-FRM-103',
        title: 'Safe Sprayer & Input Handling',
        category: 'Safety & Hygiene',
        description: 'Wear mask/gloves during spraying and store farm inputs safely.',
        keywords: ['mask', 'glove', 'safety', 'wash', 'chemical', 'pesticide', 'store', 'ppe'],
        requiredForCore: true,
        bridgeModule: 'Protective spraying practices & safe storage training',
        weight: 25,
      },
    ],
  },
  {
    code: 'QP-DRV-COM',
    occupation: 'Driver',
    category: 'non_technical',
    title: 'Light Motor Vehicle / Commercial Driver',
    nsqfLevel: 'NSQF Level 3 / 4',
    sector: 'Logistics & Automotive',
    qpCode: 'ASC/Q9702',
    description: 'Safe passenger/goods driving, traffic rules, daily vehicle inspection, route navigation, and courteous customer service.',
    sampleQuestions: {
      en: [
        'Which vehicles do you drive (auto, car, taxi, van, truck)?',
        'How do you check the vehicle before starting a trip?',
        'Do you use maps or GPS on your phone?',
      ],
      te: [
        'మీరు ఏ వాహనాలు నడుపుతారు (ఆటో, కారు, వ్యాన్, ట్రక్)?',
        'ప్రయాణం ప్రారంభించే ముందు వాహనాన్ని ఎలా తనిఖీ చేస్తారు?',
        'ఫోన్‌లో మ్యాప్స్ లేదా GPS ఉపయోగిస్తారా?',
      ],
      hi: [
        'आप कौन से वाहन चलाते हैं (ऑटो, कार, टैक्सी, वैन, ट्रक)?',
        'यात्रा शुरू करने से पहले गाड़ी की जांच कैसे करते हैं?',
        'क्या आप फोन पर मैप्स या GPS इस्तेमाल करते हैं?',
      ],
    },
    commonTasks: ['Car / taxi / auto / van driving', 'Daily tyre, oil & brake check', 'Following road signs & speed limits', 'Using GPS / map routes', 'Safe night & rain driving', 'Helping passengers / goods safely'],
    commonTools: ['Driving License', 'First-Aid Kit', 'Warning Triangle', 'Phone GPS / Maps', 'Jack & Spare Tyre'],
    safetyChecks: ['Always wear seatbelt & check mirrors', 'Never drive drowsy or after alcohol', 'Keep emergency & first-aid kit ready'],
    units: [
      {
        code: 'NOS-DRV-101',
        title: 'Safe Driving & Traffic Rules',
        category: 'Core Skill',
        description: 'Drive smoothly following road signals, speed limits, and defensive habits.',
        keywords: ['drive', 'driving', 'car', 'auto', 'taxi', 'van', 'truck', 'bus', 'road', 'traffic', 'signal', 'route', 'passenger', 'delivery', 'goods'],
        requiredForCore: true,
        bridgeModule: 'Defensive driving & highway hazard awareness',
        weight: 45,
      },
      {
        code: 'NOS-DRV-102',
        title: 'Pre-Trip Check & Navigation',
        category: 'Tools & Quality',
        description: 'Inspect tyres, oil, lights, brakes, and follow GPS/maps reliably.',
        keywords: ['tyre', 'oil', 'brake', 'check', 'light', 'gps', 'map', 'navigate', 'puncture', 'mirror', 'fuel', 'license'],
        requiredForCore: true,
        bridgeModule: 'Digital trip log, GPS & basic roadside troubleshooting',
        weight: 30,
      },
      {
        code: 'NOS-DRV-103',
        title: 'Passenger Safety & First Aid',
        category: 'Safety & Hygiene',
        description: 'Use seatbelts, handle emergencies calmly, and keep vehicle clean.',
        keywords: ['seatbelt', 'belt', 'safety', 'first aid', 'clean', 'polite', 'night', 'rain', 'emergency'],
        requiredForCore: true,
        bridgeModule: 'First-aid basics & passenger etiquette refresher',
        weight: 25,
      },
    ],
  },
  {
    code: 'QP-HSK-GEN',
    occupation: 'Housekeeping worker',
    category: 'non_technical',
    title: 'Housekeeping & Facility Cleaning Associate',
    nsqfLevel: 'NSQF Level 2 / 3',
    sector: 'Domestic Workers & Hospitality',
    qpCode: 'THC/Q5701',
    description: 'Room cleaning, sanitization, floor/surface care, safe use of cleaning liquids, and waste sorting.',
    sampleQuestions: {
      en: [
        'Where have you worked (homes, offices, hotels, hospitals)?',
        'How do you clean bathrooms, floors, and glass surfaces?',
        'Do you use gloves and keep cleaning liquids separate?',
      ],
      te: [
        'మీరు ఎక్కడ పని చేశారు (ఇళ్లు, ఆఫీసులు, హోటళ్లు, ఆసుపత్రులు)?',
        'బాత్‌రూమ్, నేల, అద్దాలను ఎలా శుభ్రం చేస్తారు?',
        'గ్లౌజులు వాడటం మరియు లిక్విడ్‌లను వేరుగా ఉంచడం చేస్తారా?',
      ],
      hi: [
        'आपने कहाँ काम किया है (घर, ऑफिस, होटल, अस्पताल)?',
        'आप बाथरूम, फर्श और शीशे कैसे साफ करते हैं?',
        'क्या आप दस्ताने पहनते हैं और केमिकल अलग रखते हैं?',
      ],
    },
    commonTasks: ['Sweeping & mopping floors', 'Dusting furniture & fans', 'Bathroom & kitchen sanitizing', 'Bed making & linen care', 'Dry & wet waste sorting', 'Safe chemical dilution'],
    commonTools: ['Mop & Bucket', 'Microfiber Cloth', 'Vacuum Cleaner', 'Rubber Gloves', 'Mask', 'Color-coded Bins'],
    safetyChecks: ['Never mix acid/bleach with other cleaners', 'Place wet-floor warning', 'Wear gloves & mask while cleaning'],
    units: [
      {
        code: 'NOS-HSK-101',
        title: 'Surface, Room & Sanitization Care',
        category: 'Core Skill',
        description: 'Clean rooms, beds, glass, kitchens, and washrooms thoroughly.',
        keywords: ['clean', 'mop', 'sweep', 'dust', 'room', 'floor', 'bathroom', 'washroom', 'kitchen', 'bed', 'hotel', 'home', 'office', 'hospital', 'sanitize'],
        requiredForCore: true,
        bridgeModule: 'Hospital/hotel sanitization & modern microfiber care',
        weight: 45,
      },
      {
        code: 'NOS-HSK-102',
        title: 'Waste Sorting & Equipment Care',
        category: 'Tools & Quality',
        description: 'Separate wet/dry/bio waste and maintain cleaning tools neatly.',
        keywords: ['waste', 'garbage', 'bin', 'dry', 'wet', 'vacuum', 'laundry', 'iron', 'fold', 'organize'],
        requiredForCore: true,
        bridgeModule: 'Color-coded waste segregation & laundry care',
        weight: 25,
      },
      {
        code: 'NOS-HSK-103',
        title: 'Chemical Safety & Personal Protection',
        category: 'Safety & Hygiene',
        description: 'Use gloves/masks, avoid mixing chemicals, and prevent slips.',
        keywords: ['glove', 'mask', 'safety', 'chemical', 'acid', 'bleach', 'slip', 'wet floor', 'hygiene', 'liquid'],
        requiredForCore: true,
        bridgeModule: 'Safe dilution of disinfectants & chemical hazards',
        weight: 30,
      },
    ],
  },
  {
    code: 'QP-BTY-GEN',
    occupation: 'Beautician',
    category: 'non_technical',
    title: 'Beauty Therapist & Salon Worker',
    nsqfLevel: 'NSQF Level 3 / 4',
    sector: 'Beauty & Wellness',
    qpCode: 'BWS/Q0102',
    description: 'Skincare, facials, threading, waxing, manicure/pedicure, hair care, bridal makeup, and tool sterilization.',
    sampleQuestions: {
      en: [
        'Which beauty or salon services can you provide?',
        'How do you clean and sanitize scissors, combs, and brushes?',
        'How do you check skin sensitivity before a service?',
      ],
      te: [
        'మీరు ఏ బ్యూటీ లేదా సెలూన్ సేవలు అందిస్తారు?',
        'కత్తెరలు, దువ్వెనలు, బ్రష్‌లను ఎలా శుభ్రం చేస్తారు?',
        'సేవకు ముందు చర్మ అలెర్జీని ఎలా చెక్ చేస్తారు?',
      ],
      hi: [
        'आप कौन सी ब्यूटी या सैलून सेवाएं देती हैं?',
        'कैंची, कंघी और ब्रश को कैसे साफ व स्टेरिलाइज करती हैं?',
        'सेवा से पहले त्वचा की जांच कैसे करती हैं?',
      ],
    },
    commonTasks: ['Eyebrow threading', 'Facials & clean-ups', 'Waxing & hair removal', 'Hair cutting & styling', 'Manicure & pedicure', 'Mehndi & makeup', 'Tool cleaning & client hygiene'],
    commonTools: ['Threading Thread', 'Brushes & Sponges', 'Hair Dryer', 'Scissors & Comb', 'Sterilizer', 'Wax Heater'],
    safetyChecks: ['Do patch test for dyes/creams', 'Sanitize metal tools before every client', 'Use clean towels & gloves'],
    units: [
      {
        code: 'NOS-BTY-101',
        title: 'Skincare, Grooming & Hair Services',
        category: 'Core Skill',
        description: 'Deliver threading, facials, waxing, nail care, and hair styling neatly.',
        keywords: ['facial', 'thread', 'threading', 'wax', 'hair', 'cut', 'style', 'makeup', 'bridal', 'manicure', 'pedicure', 'skin', 'salon', 'beauty', 'mehndi'],
        requiredForCore: true,
        bridgeModule: 'Skin-type analysis & modern hair care workshop',
        weight: 45,
      },
      {
        code: 'NOS-BTY-102',
        title: 'Client Consultation & Care',
        category: 'Documentation & Service',
        description: 'Ask about skin allergies, explain steps clearly, and advise aftercare.',
        keywords: ['client', 'customer', 'allergy', 'patch', 'consult', 'cream', 'product', 'advice', 'care'],
        requiredForCore: true,
        bridgeModule: 'Allergy patch-testing & product ingredient guide',
        weight: 25,
      },
      {
        code: 'NOS-BTY-103',
        title: 'Salon Hygiene & Tool Sterilization',
        category: 'Safety & Hygiene',
        description: 'Sanitize blades/combs, change towels, and keep workstation spotless.',
        keywords: ['hygiene', 'clean', 'sanitize', 'steriliz', 'towel', 'glove', 'safety', 'wash', 'fresh'],
        requiredForCore: true,
        bridgeModule: 'Salon sterilization & safe disposal module',
        weight: 30,
      },
    ],
  },
  {
    code: 'QP-SLS-RET',
    occupation: 'Sales worker',
    category: 'non_technical',
    title: 'Retail & Field Sales Associate',
    nsqfLevel: 'NSQF Level 3',
    sector: 'Retail',
    qpCode: 'RAS/Q0104',
    description: 'Customer greeting, product explanation, billing/UPI payments, stock arrangement, and polite complaint handling.',
    sampleQuestions: {
      en: [
        'What type of shop or products have you sold?',
        'How do you handle billing, cash, or UPI payments?',
        'How do you help an unhappy customer?',
      ],
      te: [
        'మీరు ఎలాంటి దుకాణం లేదా వస్తువులు అమ్మారు?',
        'బిల్లింగ్, నగదు లేదా UPI చెల్లింపులను ఎలా చూస్తారు?',
        'అసంతృప్తిగా ఉన్న కస్టమర్‌తో ఎలా మాట్లాడతారు?',
      ],
      hi: [
        'आपने किस तरह की दुकान या सामान बेचा है?',
        'आप बिलिंग, नकद या UPI पेमेंट कैसे संभालते हैं?',
        'नाराज़ ग्राहक की मदद कैसे करते हैं?',
      ],
    },
    commonTasks: ['Greeting & helping customers', 'Explaining prices & offers', 'Cash & UPI / QR billing', 'Arranging shelves & stock', 'Checking expiry & stock counts', 'Handling returns politely'],
    commonTools: ['QR / UPI Payment Stand', 'Billing Machine / Phone', 'Calculator', 'Stock Register', 'Price Tags'],
    safetyChecks: ['Verify digital payment confirmation', 'Keep cash drawer secure', 'Handle electrical/glass goods carefully'],
    units: [
      {
        code: 'NOS-SLS-101',
        title: 'Customer Handling & Selling',
        category: 'Core Skill',
        description: 'Welcome buyers warmly, listen to needs, and explain products honestly.',
        keywords: ['customer', 'sell', 'sales', 'shop', 'store', 'product', 'price', 'offer', 'help', 'speak', 'explain', 'buyer', 'retail', 'field'],
        requiredForCore: true,
        bridgeModule: 'Effective product pitching & customer retention skills',
        weight: 45,
      },
      {
        code: 'NOS-SLS-102',
        title: 'Billing, Payments & Stock Display',
        category: 'Tools & Quality',
        description: 'Manage cash, UPI/QR receipts, stock shelves, and check item counts.',
        keywords: ['bill', 'billing', 'cash', 'upi', 'qr', 'payment', 'stock', 'shelf', 'count', 'expiry', 'register', 'arrange'],
        requiredForCore: true,
        bridgeModule: 'POS billing software & basic inventory tracking',
        weight: 35,
      },
      {
        code: 'NOS-SLS-103',
        title: 'Return Handling & Shop Safety',
        category: 'Safety & Hygiene',
        description: 'Handle complaints politely and follow safe cash/store closing habits.',
        keywords: ['return', 'complaint', 'polite', 'exchange', 'safe', 'security', 'clean', 'lock'],
        requiredForCore: false,
        bridgeModule: 'Service recovery & digital fraud awareness',
        weight: 20,
      },
    ],
  },
  {
    code: 'QP-CAR-GEN',
    occupation: 'Care worker',
    category: 'non_technical',
    title: 'Home Care & Elder/Patient Assistant',
    nsqfLevel: 'NSQF Level 3',
    sector: 'Healthcare & Caregiving',
    qpCode: 'HSS/Q5101',
    description: 'Assisting elders, patients, or children with mobility, hygiene, meals, medicine reminders, and emergency alertness.',
    sampleQuestions: {
      en: [
        'Who have you cared for (elderly, patients, or children)?',
        'What daily support do you provide (feeding, bathing, walking, medicines)?',
        'What would you do first if someone feels dizzy or falls?',
      ],
      te: [
        'మీరు ఎవరిని సంరక్షించారు (వృద్ధులు, రోగులు లేదా పిల్లలు)?',
        'రోజువారీగా ఎలాంటి సహాయం చేస్తారు (ఆహారం, స్నానం, నడక, మందులు)?',
        'ఎవరికైనా కళ్లు తిరిగినా లేదా పడిపోయినా ముందుగా ఏమి చేస్తారు?',
      ],
      hi: [
        'आपने किसकी देखभाल की है (बुजुर्ग, मरीज या बच्चे)?',
        'आप रोज़ क्या मदद करते हैं (खाना, नहलाना, चलना, दवा याद दिलाना)?',
        'अगर किसी को चक्कर आ जाए या गिर जाए तो पहले क्या करेंगे?',
      ],
    },
    commonTasks: ['Helping walk & move safely', 'Meal & water assistance', 'Personal hygiene & bed making', 'Medicine time reminders', 'Checking temperature / comfort', 'Calling family or doctor in emergency'],
    commonTools: ['Thermometer', 'BP Monitor', 'Wheelchair / Walker', 'Hand Sanitizer', 'Medicine Chart', 'Gloves'],
    safetyChecks: ['Wash hands before & after care', 'Support safely to avoid falls', 'Never give unprescribed medicine'],
    units: [
      {
        code: 'NOS-CAR-101',
        title: 'Daily Living & Mobility Support',
        category: 'Core Skill',
        description: 'Assist elders/patients gently with meals, hygiene, dressing, and safe movement.',
        keywords: ['elder', 'patient', 'child', 'baby', 'care', 'walk', 'wheelchair', 'feed', 'meal', 'bath', 'clean', 'bed', 'medicine', 'remind', 'help'],
        requiredForCore: true,
        bridgeModule: 'Safe patient transfer & bed-sore prevention module',
        weight: 45,
      },
      {
        code: 'NOS-CAR-102',
        title: 'Hygiene & Infection Prevention',
        category: 'Safety & Hygiene',
        description: 'Practice proper handwashing, clean linen, mask/glove use, and respectful care.',
        keywords: ['hygiene', 'wash', 'sanitizer', 'glove', 'mask', 'clean', 'linen', 'respect', 'gentle', 'polite'],
        requiredForCore: true,
        bridgeModule: 'Home infection control & waste disposal training',
        weight: 30,
      },
      {
        code: 'NOS-CAR-103',
        title: 'Health Observation & Emergency Steps',
        category: 'Tools & Quality',
        description: 'Notice sudden changes, track basic readings, and call help immediately.',
        keywords: ['emergency', 'doctor', 'ambulance', 'fall', 'fever', 'bp', 'temperature', 'thermometer', 'dizzy', 'call', 'first aid'],
        requiredForCore: true,
        bridgeModule: 'Vital signs recording & basic emergency response',
        weight: 25,
      },
    ],
  },
  {
    code: 'QP-OFC-AST',
    occupation: 'Office assistant',
    category: 'non_technical',
    title: 'Office Operations & Data Entry Assistant',
    nsqfLevel: 'NSQF Level 3',
    sector: 'Office Administration & IT-ITeS',
    qpCode: 'SSC/Q2212',
    description: 'Filing, typing, phone handling, printing/scanning, visitor reception, basic Excel/email, and office confidentiality.',
    sampleQuestions: {
      en: [
        'What daily tasks do you handle in your office?',
        'Are you comfortable with computers, typing, Excel, or email?',
        'Do you manage files, printing, or welcoming visitors?',
      ],
      te: [
        'మీరు ఆఫీసులో రోజూ ఏ పనులు చూస్తారు?',
        'కంప్యూటర్, టైపింగ్, ఎక్సెల్ లేదా ఈమెయిల్ వాడగలరా?',
        'ఫైల్స్, ప్రింటింగ్ లేదా సందర్శకులను స్వాగతించే పని చేస్తారా?',
      ],
      hi: [
        'आप ऑफिस में रोज़ कौन से काम संभालते हैं?',
        'क्या आप कंप्यूटर, टाइपिंग, एक्सेल या ईमेल का काम जानते हैं?',
        'क्या आप फाइलें, प्रिंटिंग या आने वाले मेहमानों को संभालते हैं?',
      ],
    },
    commonTasks: ['Typing letters & data entry', 'Filing & organizing records', 'Printing, copying & scanning', 'Phone calls & visitor welcome', 'Sending WhatsApp/Email updates', 'Dispatch & bill register upkeep'],
    commonTools: ['Computer / Laptop', 'Printer & Scanner', 'Spreadsheet / Excel', 'Email', 'File Folders', 'Phone'],
    safetyChecks: ['Keep office files private & locked', 'Double-check numbers before sending', 'Use strong passwords'],
    units: [
      {
        code: 'NOS-OFC-101',
        title: 'Office Filing, Reception & Coordination',
        category: 'Core Skill',
        description: 'Organize registers/files, answer calls politely, and guide visitors.',
        keywords: ['file', 'filing', 'record', 'register', 'phone', 'call', 'visitor', 'reception', 'office', 'print', 'scan', 'copy', 'courier', 'dispatch', 'bill'],
        requiredForCore: true,
        bridgeModule: 'Digital filing, calendar & email etiquette guide',
        weight: 40,
      },
      {
        code: 'NOS-OFC-102',
        title: 'Basic Computer, Typing & Data Entry',
        category: 'Tools & Quality',
        description: 'Enter data accurately, type simple notes, and use email/spreadsheets.',
        keywords: ['computer', 'type', 'typing', 'excel', 'sheet', 'word', 'email', 'data', 'entry', 'whatsapp', 'laptop', 'document', 'report'],
        requiredForCore: true,
        bridgeModule: 'Practical Excel formulas & fast typing practice',
        weight: 35,
      },
      {
        code: 'NOS-OFC-103',
        title: 'Data Privacy & Record Accuracy',
        category: 'Documentation & Service',
        description: 'Protect confidential documents and verify figures carefully.',
        keywords: ['privacy', 'password', 'lock', 'careful', 'check', 'accurate', 'confidential', 'backup', 'safety'],
        requiredForCore: false,
        bridgeModule: 'Workplace cyber hygiene & data privacy basics',
        weight: 25,
      },
    ],
  },
];

export function findStandardForOccupation(occupation: string, standards: QualificationStandard[] = INITIAL_STANDARDS): QualificationStandard {
  const lower = occupation.trim().toLowerCase();
  const exact = standards.find((s) => s.occupation.toLowerCase() === lower);
  if (exact) return exact;

  const partial = standards.find(
    (s) => lower.includes(s.occupation.toLowerCase()) || s.occupation.toLowerCase().includes(lower)
  );
  if (partial) return partial;

  // Fallback generic standard for custom occupations
  return {
    code: 'QP-GEN-RPL',
    occupation: occupation || 'General Worker',
    category: 'non_technical',
    title: `${occupation || 'Skilled Worker'} (Custom RPL Mapping)`,
    nsqfLevel: 'NSQF Level 2 / 3 (Provisional)',
    sector: 'Cross-Sector Informal Workforce',
    qpCode: 'GEN/RPL/0001',
    description: 'General recognition framework for custom occupations entered by workers in their own words.',
    sampleQuestions: UI_COPY.en.tellWorkQuestion
      ? {
          en: [
            'What main tasks do you do every day?',
            'Which tools or equipment do you use?',
            'How do you stay safe while working?',
          ],
          te: [
            'మీరు రోజూ చేసే ప్రధాన పనులు ఏవి?',
            'ఏ పనిముట్లు ఉపయోగిస్తారు?',
            'పని చేసేటప్పుడు ఎలాంటి భద్రత పాటిస్తారు?',
          ],
          hi: [
            'आप रोज़ कौन से मुख्य काम करते हैं?',
            'आप कौन से औज़ार इस्तेमाल करते हैं?',
            'काम करते समय सुरक्षा का ध्यान कैसे रखते हैं?',
          ],
        }
      : { en: [], te: [], hi: [] },
    commonTasks: ['Core daily task execution', 'Quality check of finished work', 'Tool handling & upkeep', 'Customer / team communication', 'Workplace safety'],
    commonTools: ['Hand tools', 'Measuring tools', 'Safety gear / PPE', 'Mobile phone'],
    safetyChecks: ['Use appropriate protective gear', 'Keep work area clean & dry', 'Follow safe equipment habits'],
    units: [
      {
        code: 'NOS-GEN-101',
        title: 'Core Work Execution',
        category: 'Core Skill',
        description: 'Demonstrate reliable execution of primary job tasks.',
        keywords: ['work', 'make', 'fix', 'repair', 'build', 'help', 'service', 'daily', 'handle', 'manage', 'prepare'],
        requiredForCore: true,
        bridgeModule: 'Structured trade-specific skill upgrading workshop',
        weight: 50,
      },
      {
        code: 'NOS-GEN-102',
        title: 'Tools, Quality & Customer Care',
        category: 'Tools & Quality',
        description: 'Use tools properly and maintain good quality standards.',
        keywords: ['tool', 'machine', 'quality', 'check', 'clean', 'finish', 'customer', 'time'],
        requiredForCore: true,
        bridgeModule: 'Quality standards & workplace productivity module',
        weight: 25,
      },
      {
        code: 'NOS-GEN-103',
        title: 'Workplace Safety & Hygiene',
        category: 'Safety & Hygiene',
        description: 'Follow essential safety, cleanliness, and hazard checks.',
        keywords: ['safety', 'safe', 'ppe', 'glove', 'mask', 'clean', 'hygiene', 'careful'],
        requiredForCore: true,
        bridgeModule: 'Occupational health & safety orientation',
        weight: 25,
      },
    ],
  };
}

export function createChecklistForStandard(std: QualificationStandard): ChecklistEntry[] {
  return std.units.map((unit, idx) => ({
    criterionCode: `CHK-${idx + 1}`,
    unitCode: unit.code,
    label: unit.title,
    safetyCritical: unit.category === 'Safety & Hygiene',
    rating: 'not_observed',
    note: '',
  }));
}

export function runLocalDemoAnalysis(
  worker: Pick<
    WorkerRecord,
    'candidateName' | 'occupation' | 'category' | 'yearsExperience' | 'language' | 'workSummary' | 'voiceTranscript' | 'qaResponses' | 'selectedTasks' | 'selectedTools' | 'safetyPractices' | 'evidence'
  >,
  standard: QualificationStandard,
  notice = 'Demonstration Mode: Using rule-based NSQF rubric matching because live AI analysis is currently unavailable.'
): AiAnalysisResult {
  const corpusParts = [
    worker.workSummary || '',
    worker.voiceTranscript || '',
    ...(worker.qaResponses || []).map((q) => `${q.question} ${q.answer}`),
    ...(worker.selectedTasks || []),
    ...(worker.selectedTools || []),
    ...(worker.safetyPractices || []),
    ...(worker.evidence || []).map((e) => `${e.label} ${e.note} ${e.fileName}`),
  ];
  const corpus = corpusParts.join(' ').toLowerCase();

  let totalScore = 0;
  const identifiedSkills: AiAnalysisResult['identifiedSkills'] = [];
  const demonstratedCompetencies: string[] = [];
  const needsVerification: AiAnalysisResult['needsVerification'] = [];
  const recommendedTraining: AiAnalysisResult['recommendedTraining'] = [];

  const rubricBreakdown = standard.units.map((unit) => {
    const matchedSignals = unit.keywords.filter((kw) => corpus.includes(kw.toLowerCase()));
    const ratio = unit.keywords.length > 0 ? matchedSignals.length / Math.min(unit.keywords.length, 4) : 0;
    const clampedRatio = Math.min(1, ratio);
    const hasEvidenceBoost = (worker.evidence || []).length > 0 ? 0.1 : 0;
    const expBoost = worker.yearsExperience >= 5 ? 0.15 : worker.yearsExperience >= 2 ? 0.08 : 0;
    const finalUnitRatio = Math.min(1, clampedRatio + (matchedSignals.length > 0 ? hasEvidenceBoost + expBoost : 0));
    const unitScore = Math.round(unit.weight * finalUnitRatio);
    totalScore += unitScore;

    const status: 'Demonstrated' | 'Partial' | 'Needs Verification' =
      finalUnitRatio >= 0.65 ? 'Demonstrated' : finalUnitRatio >= 0.35 ? 'Partial' : 'Needs Verification';

    const reason =
      status === 'Demonstrated'
        ? `Clear mention of ${matchedSignals.slice(0, 4).join(', ')} aligned with ${unit.code}.`
        : status === 'Partial'
          ? `Found initial signals (${matchedSignals.join(', ') || 'experience years'}), but more practical detail or photo proof is needed.`
          : `No direct evidence found for ${unit.title}. Recommend checking during hands-on assessor review.`;

    if (status === 'Demonstrated') {
      demonstratedCompetencies.push(unit.title);
      identifiedSkills.push({
        skill: unit.title,
        confidence: 'Strong',
        evidenceSource: matchedSignals.slice(0, 3).join(', ') || 'Worker self-declaration',
        explanation: reason,
      });
    } else if (status === 'Partial') {
      identifiedSkills.push({
        skill: unit.title,
        confidence: 'Moderate',
        evidenceSource: matchedSignals.slice(0, 3).join(', ') || 'Experience summary',
        explanation: reason,
      });
      needsVerification.push({
        competency: unit.title,
        reason,
        suggestedEvidence: `Upload a clear photo or short note showing ${unit.title.toLowerCase()}.`,
      });
      recommendedTraining.push({
        module: unit.bridgeModule,
        duration: '1–2 days',
        priority: unit.category === 'Safety & Hygiene' ? 'High' : 'Medium',
        reason: `Closes partial gap identified under ${unit.code}.`,
      });
    } else {
      needsVerification.push({
        competency: unit.title,
        reason,
        suggestedEvidence: `Practical demonstration with an assessor for ${unit.title.toLowerCase()}.`,
      });
      recommendedTraining.push({
        module: unit.bridgeModule,
        duration: '2–3 days',
        priority: unit.category === 'Safety & Hygiene' ? 'High' : 'Medium',
        reason: `Required to meet ${standard.nsqfLevel} benchmark for ${unit.code}.`,
      });
    }

    return {
      unitCode: unit.code,
      unitTitle: unit.title,
      category: unit.category,
      weight: unit.weight,
      score: unitScore,
      status,
      matchedSignals,
      reason,
      bridgeModule: unit.bridgeModule,
    };
  });

  // Also add selected tasks as concrete plain-English skills
  (worker.selectedTasks || []).slice(0, 5).forEach((task) => {
    if (!identifiedSkills.some((s) => s.skill.toLowerCase() === task.toLowerCase())) {
      identifiedSkills.push({
        skill: task,
        confidence: 'Strong',
        evidenceSource: 'Selected hands-on task',
        explanation: `Reported as a regular work task over ${worker.yearsExperience} year(s) of experience.`,
      });
    }
  });

  const overallRubricScore = Math.max(0, Math.min(100, totalScore));
  const estimatedSkillLevel: AiAnalysisResult['estimatedSkillLevel'] =
    overallRubricScore >= 80
      ? 'Master Practitioner (Level 5)'
      : overallRubricScore >= 60
        ? 'Skilled Practitioner (Level 4)'
        : overallRubricScore >= 38
          ? 'Intermediate (Level 3)'
          : 'Beginner (Level 1-2)';

  const gapNames = needsVerification.map((g) => g.competency).slice(0, 2).join(' and ');
  const simpleSummaryEn =
    needsVerification.length > 0
      ? `You have demonstrated ${demonstratedCompetencies.length} core ${worker.occupation.toLowerCase()} area(s) through your work description and selections. Further practical assessment is recommended for ${gapNames}.`
      : `You have demonstrated strong experience across the main ${worker.occupation.toLowerCase()} competencies for ${standard.nsqfLevel}. An authorised human assessor will verify your work before final certification.`;

  const simpleSummaryLocalized =
    worker.language === 'te'
      ? needsVerification.length > 0
        ? `మీరు మీ ${worker.occupation} అనుభవం ద్వారా ${demonstratedCompetencies.length} ముఖ్య నైపుణ్యాలను చూపించారు. ${gapNames} కోసం అసెసర్ ప్రత్యక్ష పరిశీలన అవసరం.`
        : `మీరు ${worker.occupation} వృత్తిలో మంచి అనుభవం చూపించారు. తుది సర్టిఫికేషన్ కోసం అసెసర్ ధృవీకరణ అవసరం.`
      : worker.language === 'hi'
        ? needsVerification.length > 0
          ? `आपने अपने ${worker.occupation} अनुभव से ${demonstratedCompetencies.length} मुख्य कौशल दिखाए हैं। ${gapNames} के लिए परीक्षक द्वारा आगे की जांच की सलाह दी जाती है।`
          : `आपने ${worker.occupation} के मुख्य कौशलों में अच्छा अनुभव दिखाया है। अंतिम प्रमाणपत्र के लिए मानव परीक्षक की मंजूरी आवश्यक है।`
        : simpleSummaryEn;

  const evidenceFindings =
    (worker.evidence || []).length > 0
      ? worker.evidence.map((ev) => `${ev.type.toUpperCase()} uploaded: "${ev.label}" (${ev.fileName}) — ready for assessor inspection.`)
      : ['No work photos or documents uploaded yet. Adding 1–2 photos helps assessors verify skills faster.'];

  return {
    mode: 'demo_fallback',
    modelUsed: 'NSQF Rubric Demo Engine',
    notice,
    occupationUnderstood: worker.occupation,
    estimatedSkillLevel,
    nsqfLevelSuggested: standard.nsqfLevel,
    qualificationPackCode: standard.qpCode || standard.code,
    overallRubricScore,
    rubricBreakdown,
    identifiedSkills,
    demonstratedCompetencies,
    needsVerification,
    recommendedTraining,
    simpleSummaryEn,
    simpleSummaryLocalized,
    language: worker.language,
    evidenceFindings,
    followUpQuestions: standard.sampleQuestions[worker.language] || standard.sampleQuestions.en,
    humanCertificationNote:
      'AI results assist assessment only. Final RPL certification decisions must be made by an authorised human assessor.',
    analyzedAt: new Date().toISOString(),
  };
}

export const INITIAL_SAMPLE_WORKERS: WorkerRecord[] = [
  {
    id: 'RPL-ELC-001',
    candidateName: 'Ramesh Kumar',
    ageGroup: '26–35 years',
    phone: '98XXXXXX14',
    district: 'Warangal, Telangana',
    occupation: 'Electrician',
    category: 'technical',
    yearsExperience: 6,
    language: 'te',
    workSummary: 'I can install fans, repair wiring, fix switches and sockets, fit MCB boards, and check faults with a line tester and multimeter.',
    voiceTranscript: 'నేను ఫ్యాన్లు బిగిస్తాను, వైరింగ్ రిపేర్ చేస్తాను, స్విచ్ బోర్డులు మరియు MCB బాక్స్‌లు ఫిట్ చేస్తాను.',
    qaResponses: [
      { question: 'What electrical work can you do on your own?', answer: 'Fan installation, switchboards, house wiring, MCB box fitting, inverter connection.', viaVoice: true },
      { question: 'How do you check safety before touching wires?', answer: 'I turn off the main MCB switch and check with a line tester before starting.' },
    ],
    selectedTasks: ['Fan installation', 'Switch & socket fixing', 'House wiring & conduit work', 'MCB & distribution box fitting'],
    selectedTools: ['Line Tester', 'Multimeter', 'Pliers', 'Wire Stripper', 'Screwdriver Set'],
    safetyPractices: ['Turn off MCB / main switch first', 'Check live wire with tester'],
    checklist: [
      { criterionCode: 'CHK-1', unitCode: 'NOS-ELC-101', label: 'Wiring, Switches & Fixture Installation', safetyCritical: false, rating: 'competent', note: 'Cleanly wired switchboard and fan regulator.' },
      { criterionCode: 'CHK-2', unitCode: 'NOS-ELC-102', label: 'Electrical Safety & Supply Isolation', safetyCritical: true, rating: 'competent', note: 'Verified dead circuit with line tester.' },
      { criterionCode: 'CHK-3', unitCode: 'NOS-ELC-103', label: 'Fault Checking & Earthing', safetyCritical: false, rating: 'developing', note: 'Needs guided earthing resistance test.' },
      { criterionCode: 'CHK-4', unitCode: 'NOS-ELC-104', label: 'Simple Wiring Plans & Load Notes', safetyCritical: false, rating: 'not_observed', note: '' },
    ],
    evidence: [
      {
        id: 'ev-elc-1',
        criterionCode: 'CHK-1',
        label: 'Completed MCB distribution board',
        type: 'photo',
        fileName: 'mcb_panel_work.jpg',
        dataUrl: HERO_IMAGES.technical,
        note: 'Residential 8-way MCB box installed cleanly.',
        aiObservation: 'Neat cable routing visible inside panel; assessor should inspect earthing terminal torque.',
        capturedAt: 'Sample record',
      },
    ],
    assessmentStatus: 'approved',
    assessorName: 'A. Srinivas',
    assessorEmail: 'assessor@skillpro.gov.in',
    assessorRemarks: 'Strong practical skill in domestic wiring and switchboard installation. Recommended for NSQF Level 3/4 recognition with optional diagram-reading module.',
    reviewedAt: '2026-12-18',
    syncState: 'synced',
    isSample: true,
    createdAt: '2026-12-15T09:00:00Z',
    updatedAt: '2026-12-18T14:20:00Z',
  },
  {
    id: 'RPL-TLR-002',
    candidateName: 'Lakshmi Devi',
    ageGroup: '36–45 years',
    phone: '97XXXXXX42',
    district: 'Guntur, Andhra Pradesh',
    occupation: 'Tailor',
    category: 'non_technical',
    yearsExperience: 8,
    language: 'te',
    workSummary: 'I stitch blouses, shirts, pants, salwar suits, and dresses. I take body measurements myself, cut cloth cleanly, and do zip/button repairs and pressing.',
    voiceTranscript: 'నేను బ్లౌజులు, షర్టులు, ప్యాంట్లు, డ్రెస్సులు కుడతాను. కొలతలు తీసుకుని గుడ్డ కట్ చేస్తాను.',
    qaResponses: [
      { question: 'What type of clothes can you stitch?', answer: 'Shirts, pants, blouses, dresses, and school uniforms.', viaVoice: true },
      { question: 'Can you take measurements and cut cloth on your own?', answer: 'Yes, I do measuring, chalk marking, and cutting myself for regular customers.' },
    ],
    selectedTasks: ['Body measurement taking', 'Pattern marking & cutting', 'Shirt & pant stitching', 'Blouse / salwar / dress stitching', 'Ironing & final finishing'],
    selectedTools: ['Sewing Machine', 'Measuring Tape', 'Tailoring Scissors', 'Chalk', 'Steam Iron'],
    safetyPractices: ['Switch off motor while threading', 'Store sharp scissors safely'],
    checklist: [
      { criterionCode: 'CHK-1', unitCode: 'NOS-TLR-101', label: 'Measurements & Fabric Cutting', safetyCritical: false, rating: 'competent', note: 'Accurate measuring and minimal fabric waste.' },
      { criterionCode: 'CHK-2', unitCode: 'NOS-TLR-102', label: 'Garment Stitching & Machine Handling', safetyCritical: false, rating: 'competent', note: 'Even stitching seams on cotton shirt.' },
      { criterionCode: 'CHK-3', unitCode: 'NOS-TLR-103', label: 'Finishing, Quality & Needle Safety', safetyCritical: true, rating: 'developing', note: 'Recommend short overlock finishing session.' },
    ],
    evidence: [
      {
        id: 'ev-tlr-1',
        criterionCode: 'CHK-1',
        label: 'Fabric measurement & stitching workspace',
        type: 'photo',
        fileName: 'tailoring_table_work.jpg',
        dataUrl: HERO_IMAGES.tailor,
        note: 'Clean cotton panel measured and ready for stitching.',
        aiObservation: 'Proper measuring tape placement and tidy sewing station observed.',
        capturedAt: 'Sample record',
      },
    ],
    assessmentStatus: 'under_review',
    assessorName: '',
    assessorRemarks: '',
    syncState: 'synced',
    isSample: true,
    createdAt: '2026-12-19T10:30:00Z',
    updatedAt: '2026-12-20T11:15:00Z',
  },
  {
    id: 'RPL-FRM-003',
    candidateName: 'Harpreet Singh',
    ageGroup: '46–55 years',
    phone: '99XXXXXX88',
    district: 'Ludhiana, Punjab',
    occupation: 'Farmer',
    category: 'non_technical',
    yearsExperience: 12,
    language: 'hi',
    workSummary: 'I grow vegetables and wheat using drip irrigation and organic compost. I check soil moisture and manage crop harvest and grading.',
    qaResponses: [
      { question: 'Which crops do you grow and take care of?', answer: 'Tomato, leafy vegetables, wheat, and seasonal pulses.' },
    ],
    selectedTasks: ['Soil prep & sowing', 'Drip / canal irrigation', 'Fertilizer & compost care', 'Harvesting & grading'],
    selectedTools: ['Drip Irrigation Valve', 'Spade / Hoe', 'Sprayer'],
    safetyPractices: ['Wash hands after handling inputs'],
    checklist: createChecklistForStandard(INITIAL_STANDARDS.find((s) => s.occupation === 'Farmer')!),
    evidence: [
      {
        id: 'ev-frm-1',
        criterionCode: 'CHK-1',
        label: 'Drip irrigation line inspection',
        type: 'photo',
        fileName: 'drip_irrigation_field.jpg',
        dataUrl: HERO_IMAGES.agriculture,
        note: 'Inspecting emitters across vegetable plot.',
        aiObservation: 'Working drip network and healthy tomato crop rows visible.',
        capturedAt: 'Sample record',
      },
    ],
    assessmentStatus: 'bridge_training',
    assessorName: 'Dr. Kavita Rao',
    assessorEmail: 'kavita.assessor@skillpro.gov.in',
    assessorRemarks: 'Excellent irrigation and crop care skill. Short 1-day refresher recommended on protective mask/glove use during spraying.',
    reviewedAt: '2026-12-20',
    syncState: 'synced',
    isSample: true,
    createdAt: '2026-12-16T07:45:00Z',
    updatedAt: '2026-12-20T09:10:00Z',
  },
  {
    id: 'RPL-CRP-004',
    candidateName: 'Suresh Nair',
    ageGroup: '36–45 years',
    phone: '94XXXXXX61',
    district: 'Ernakulam, Kerala',
    occupation: 'Carpenter',
    category: 'technical',
    yearsExperience: 9,
    language: 'en',
    workSummary: 'I build wooden doors, frames, tables, kitchen cabinets, and fit hinges and locks with measuring tape, saw, chisel, and drill.',
    qaResponses: [
      { question: 'What wooden items or repairs can you make?', answer: 'Teak doors, modular cupboards, tables, chairs, and window repair.' },
    ],
    selectedTasks: ['Door & frame fitting', 'Table & chair making', 'Cupboard & modular kitchen assembly', 'Lock & hinge fixing'],
    selectedTools: ['Measuring Tape', 'Hand Saw', 'Chisel', 'Wood Plane', 'Drill Machine'],
    safetyChecks: undefined,
    safetyPractices: ['Clamp wood firmly before cutting'],
    checklist: createChecklistForStandard(INITIAL_STANDARDS.find((s) => s.occupation === 'Carpenter')!),
    evidence: [
      {
        id: 'ev-crp-1',
        criterionCode: 'CHK-1',
        label: 'Mortise-and-tenon wooden stool frame',
        type: 'photo',
        fileName: 'wooden_joinery_review.jpg',
        dataUrl: HERO_IMAGES.assessor,
        note: 'On-site inspection with assessor.',
        aiObservation: 'Accurate square joinery observed; check eye/dust mask usage during cutting.',
        capturedAt: 'Sample record',
      },
    ],
    assessmentStatus: 'evidence_requested',
    assessorName: 'A. Srinivas',
    assessorRemarks: 'Craftsmanship looks strong.',
    evidenceRequestNote: 'Please upload one photo or short video showing dust mask and safety goggles while operating the cutting tool.',
    syncState: 'synced',
    isSample: true,
    createdAt: '2026-12-17T12:00:00Z',
    updatedAt: '2026-12-21T08:30:00Z',
  } as WorkerRecord,
  {
    id: 'RPL-PLM-005',
    candidateName: 'Mahesh Yadav',
    ageGroup: '26–35 years',
    phone: '96XXXXXX33',
    district: 'Jaipur, Rajasthan',
    occupation: 'Plumber',
    category: 'technical',
    yearsExperience: 5,
    language: 'hi',
    workSummary: 'I fix water leaks, join CPVC and PVC pipes, install taps, sinks, flush tanks, and connect overhead water tank lines.',
    qaResponses: [],
    selectedTasks: ['Tap & valve repair', 'Pipe cutting & joining', 'Leak fixing', 'Water tank line connection'],
    selectedTools: ['Pipe Wrench', 'Hacksaw', 'Teflon Tape', 'Pipe Cutter'],
    safetyPractices: ['Close water main before cutting'],
    checklist: createChecklistForStandard(INITIAL_STANDARDS.find((s) => s.occupation === 'Plumber')!),
    evidence: [],
    assessmentStatus: 'ai_analyzed',
    assessorName: '',
    assessorRemarks: '',
    syncState: 'synced',
    isSample: true,
    createdAt: '2026-12-20T15:20:00Z',
    updatedAt: '2026-12-20T15:25:00Z',
  },
  {
    id: 'RPL-CK-006',
    candidateName: 'Anitha Reddy',
    ageGroup: '26–35 years',
    phone: '93XXXXXX19',
    district: 'Hyderabad, Telangana',
    occupation: 'Cook',
    category: 'non_technical',
    yearsExperience: 7,
    language: 'te',
    workSummary: 'I cook South Indian tiffins, rice, dal, curries, and catering meals for 40 to 80 people daily. I keep my kitchen spotless and wear an apron.',
    qaResponses: [],
    selectedTasks: ['Vegetable & spice prep', 'Daily meals (rice, dal, curries, roti)', 'Breakfast / tiffin items', 'Bulk / catering cooking', 'Food storage & hygiene'],
    selectedTools: ['Gas Stove', 'Pressure Cooker', 'Mixer Grinder', 'Knives & Chopping Board'],
    safetyPractices: ['Wash hands & wear apron/hairnet', 'Turn off gas knob after cooking'],
    checklist: createChecklistForStandard(INITIAL_STANDARDS.find((s) => s.occupation === 'Cook')!),
    evidence: [],
    assessmentStatus: 'approved',
    assessorName: 'Dr. Kavita Rao',
    assessorRemarks: 'Strong hygiene and bulk meal consistency demonstrated.',
    reviewedAt: '2026-12-21',
    syncState: 'synced',
    isSample: true,
    createdAt: '2026-12-14T11:00:00Z',
    updatedAt: '2026-12-21T10:00:00Z',
  },
  {
    id: 'RPL-CAR-007',
    candidateName: 'Sunita Kumari',
    ageGroup: '36–45 years',
    phone: '91XXXXXX55',
    district: 'Patna, Bihar',
    occupation: 'Care worker',
    category: 'non_technical',
    yearsExperience: 4,
    language: 'hi',
    workSummary: 'I take care of elderly family members and patients at home—helping with walking, meals, clean clothes, and medicine reminders.',
    qaResponses: [],
    selectedTasks: ['Helping walk & move safely', 'Meal & water assistance', 'Personal hygiene & bed making', 'Medicine time reminders'],
    selectedTools: ['Thermometer', 'Hand Sanitizer', 'Medicine Chart'],
    safetyPractices: ['Wash hands before & after care', 'Support safely to avoid falls'],
    checklist: createChecklistForStandard(INITIAL_STANDARDS.find((s) => s.occupation === 'Care worker')!),
    evidence: [],
    assessmentStatus: 'submitted',
    assessorName: '',
    assessorRemarks: '',
    syncState: 'synced',
    isSample: true,
    createdAt: '2026-12-21T09:15:00Z',
    updatedAt: '2026-12-21T09:15:00Z',
  },
  {
    id: 'RPL-CMP-008',
    candidateName: 'Vikram Patel',
    ageGroup: '18–25 years',
    phone: '95XXXXXX77',
    district: 'Ahmedabad, Gujarat',
    occupation: 'Computer technician',
    category: 'technical',
    yearsExperience: 3,
    language: 'en',
    workSummary: 'I assemble desktop PCs, upgrade RAM and SSD, install Windows and drivers, set up Wi-Fi routers, and troubleshoot office printers.',
    qaResponses: [],
    selectedTasks: ['Windows & app installation', 'RAM / SSD / hard disk upgrade', 'Desktop PC assembly', 'Printer & scanner setup', 'Wi-Fi & LAN cable crimping'],
    selectedTools: ['Precision Screwdriver Kit', 'LAN Crimper', 'USB Boot Drive', 'Cable Tester'],
    safetyPractices: ['Unplug power before opening PC', 'Take customer data backup first'],
    checklist: createChecklistForStandard(INITIAL_STANDARDS.find((s) => s.occupation === 'Computer technician')!),
    evidence: [],
    assessmentStatus: 'ai_analyzed',
    assessorName: '',
    assessorRemarks: '',
    syncState: 'synced',
    isSample: true,
    createdAt: '2026-12-21T13:00:00Z',
    updatedAt: '2026-12-21T13:05:00Z',
  },
];

// Attach initial rubric analysis to sample workers so dashboards are immediately informative
INITIAL_SAMPLE_WORKERS.forEach((w) => {
  const std = findStandardForOccupation(w.occupation, INITIAL_STANDARDS);
  const analysis = runLocalDemoAnalysis(
    w,
    std,
    'Sample walkthrough analysis generated against NSQF reference rubric. Run Live AI Analysis anytime to analyse fresh inputs with Gemini.'
  );
  w.aiAnalysis = analysis;
});

export function getOccupationCategory(occupation: string): WorkerCategory {
  const lower = occupation.trim().toLowerCase();
  if (TECHNICAL_OCCUPATIONS.some((t) => t.toLowerCase() === lower || lower.includes(t.toLowerCase()))) {
    return 'technical';
  }
  return 'non_technical';
}

export function statusLabel(status: string): string {
  switch (status) {
    case 'draft':
      return 'Draft Saved';
    case 'submitted':
      return 'Submitted';
    case 'ai_analyzed':
      return 'AI Analysed';
    case 'under_review':
      return 'Under Assessor Review';
    case 'evidence_requested':
      return 'More Evidence Requested';
    case 'approved':
      return 'Approved by Assessor';
    case 'bridge_training':
      return 'Bridge Training Recommended';
    case 'rejected':
      return 'Not Approved';
    default:
      return status;
  }
}

export function statusTone(status: string): string {
  switch (status) {
    case 'approved':
      return 'text-emerald-800 bg-emerald-50 border-emerald-200';
    case 'bridge_training':
      return 'text-amber-800 bg-amber-50 border-amber-200';
    case 'evidence_requested':
      return 'text-orange-800 bg-orange-50 border-orange-200';
    case 'rejected':
      return 'text-red-800 bg-red-50 border-red-200';
    case 'ai_analyzed':
    case 'under_review':
    case 'submitted':
      return 'text-blue-800 bg-blue-50 border-blue-200';
    default:
      return 'text-slate-700 bg-slate-100 border-slate-200';
  }
}
