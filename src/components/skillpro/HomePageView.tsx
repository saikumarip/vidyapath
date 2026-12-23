import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Cpu,
  FileBarChart2,
  FileText,
  Globe2,
  Layers,
  Mic,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
  WifiOff,
  Wrench,
  Zap,
} from 'lucide-react';
import type { AppView, WorkerLanguage } from '../../types/rpl';

const HERO_ILLUSTRATION = '/src/assets/images/hero_workers_mosaic_1797933797538.jpg';
const TECH_ILLUSTRATION = '/src/assets/images/illus_technical_workers_1797933798481.jpg';
const NONTECH_ILLUSTRATION = '/src/assets/images/illus_nontechnical_workers_1797933798598.jpg';

interface HomePageViewProps {
  language: WorkerLanguage;
  onNavigate: (view: AppView) => void;
  onSelectCategory: (cat: 'technical' | 'non_technical') => void;
}

export function HomePageView({
  language,
  onNavigate,
  onSelectCategory,
}: HomePageViewProps) {
  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const heroCopy =
    language === 'te'
      ? {
          title: 'మీ నైపుణ్యాలు ముఖ్యం. AI వాటిని గుర్తిస్తుంది.',
          desc: 'మీ పని అనుభవాన్ని గుర్తింపు పొందిన నైపుణ్యాలుగా మార్చండి. క్లిష్టమైన ఫారాలు లేవు. మీకు తెలిసింది చెప్పండి — AI విశ్లేషిస్తుంది.',
          ctaPrimary: 'నా నైపుణ్య మూల్యాంకనం ప్రారంభించండి',
          ctaSecondary: 'ఇది ఎలా పనిచేస్తుందో చూడండి',
        }
      : language === 'hi'
        ? {
            title: 'आपके कौशल मायने रखते हैं। AI इन्हें पहचान दिलाता है।',
            desc: 'अपने काम के अनुभव को पहचान दिलाएं। कोई जटिल फॉर्म नहीं। बस बताएं कि आप क्या जानते हैं, और विश्लेषण AI करेगा।',
            ctaPrimary: 'मेरा कौशल मूल्यांकन शुरू करें',
            ctaSecondary: 'जानें यह कैसे काम करता है',
          }
        : {
            title: 'Your Skills Matter. Let AI Recognise Them.',
            desc: 'Turn your practical experience into recognised skills. No complicated forms. Just tell us what you know, and let AI do the analysis.',
            ctaPrimary: 'Start My Skill Assessment',
            ctaSecondary: 'Explore How It Works',
          };

  const steps = [
    {
      num: '01',
      title: 'TELL',
      desc: 'Workers explain their experience using voice or simple text.',
      icon: Mic,
    },
    {
      num: '02',
      title: 'UPLOAD',
      desc: 'Add photos, videos, or documents as proof of work.',
      icon: Upload,
    },
    {
      num: '03',
      title: 'ANALYSE',
      desc: 'AI understands the profession and identifies practical skills.',
      icon: Sparkles,
    },
    {
      num: '04',
      title: 'MATCH',
      desc: 'Map competencies against relevant occupational standards.',
      icon: Layers,
    },
    {
      num: '05',
      title: 'REPORT',
      desc: 'Generate a simple, easy-to-read skill assessment report.',
      icon: FileText,
    },
  ];

  const features = [
    {
      title: 'Voice-Based Input',
      desc: 'Speak naturally in your preferred language instead of typing long forms.',
      icon: Mic,
    },
    {
      title: 'AI Skill Analysis',
      desc: 'Automatically identify practical skills from simple descriptions and work photos.',
      icon: Cpu,
    },
    {
      title: 'Multilingual Support',
      desc: 'Built for English, Telugu, Hindi, and ready to expand across regional languages.',
      icon: Globe2,
    },
    {
      title: 'Smart Assessment Reports',
      desc: 'Generate clean, easy-to-understand competency reports for workers and assessors.',
      icon: FileBarChart2,
    },
  ];

  const reasons = [
    {
      title: 'No complicated registration',
      desc: 'Start in under a minute with only your name, job, and years of experience.',
      icon: Clock,
    },
    {
      title: 'Designed for all education levels',
      desc: 'Plain everyday language, large readable text, and friendly voice guidance.',
      icon: Users,
    },
    {
      title: 'Technical & non-technical jobs',
      desc: 'One welcoming platform for electricians, farmers, tailors, cooks, and more.',
      icon: Wrench,
    },
    {
      title: 'AI-assisted skill identification',
      desc: 'Smartly organises hands-on experience into clear, structured competency lists.',
      icon: Sparkles,
    },
    {
      title: 'Offline-friendly collection',
      desc: 'Save worker details safely on low-internet devices and sync when connected.',
      icon: WifiOff,
    },
    {
      title: 'Human assessor verification',
      desc: 'An authorised assessor always reviews evidence and makes the final decision.',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="bg-white text-[#0B1F3A]">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F0F7FF] via-white to-white">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-sm font-semibold text-blue-700">
                AI-Powered Recognition of Prior Learning
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#0B1F3A] leading-[1.08]">
                {heroCopy.title}
              </h1>

              <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-xl">
                {heroCopy.desc}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 text-base font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 rounded-xl shadow-sm transition-colors cursor-pointer min-h-[54px]"
                >
                  <span>{heroCopy.ctaPrimary}</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={scrollToHowItWorks}
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 text-base font-semibold text-[#0B1F3A] bg-white border border-blue-200 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer min-h-[54px]"
                >
                  <span>{heroCopy.ctaSecondary}</span>
                </button>
              </div>

              <div className="pt-6 border-t border-blue-100 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm font-medium text-slate-700">
                <span className="inline-flex items-center gap-2">
                  <Mic className="w-4 h-4 text-blue-700" aria-hidden="true" />
                  <span>Minimum Input</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-700" aria-hidden="true" />
                  <span>AI-Powered Analysis</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-700" aria-hidden="true" />
                  <span>Simple Skill Reports</span>
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden border border-blue-100 bg-gradient-to-br from-[#F0F7FF] to-white shadow-[0_24px_60px_-24px_rgba(11,31,58,0.18)]">
                <img
                  src={HERO_ILLUSTRATION}
                  alt="Illustration of Indian workers including an electrician, farmer, tailor, mechanic, and plumber"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WORKER CATEGORIES */}
      <section id="worker-categories" className="max-w-7xl mx-auto px-5 lg:px-8 py-16 lg:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
            Skill Recognition for Everyone
          </h2>
          <p className="text-base sm:text-lg text-slate-600">
            One simple platform welcoming both technical trades and essential non-technical professions across India.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Technical Workers Card */}
          <div className="group bg-white border border-slate-200 hover:border-blue-300 rounded-3xl overflow-hidden shadow-[0_12px_32px_-16px_rgba(11,31,58,0.1)] transition-all flex flex-col">
            <div className="bg-[#F0F7FF] overflow-hidden aspect-[4/3] sm:aspect-[16/10]">
              <img
                src={TECH_ILLUSTRATION}
                alt="Illustration of technical workers including an electrician, welder, and carpenter"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            <div className="p-8 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <h3 className="font-display text-2xl font-bold text-[#0B1F3A]">
                  Technical Workers
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  Electricians, plumbers, mechanics, welders, carpenters, construction workers, computer technicians, and machine operators.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('technical');
                  onNavigate('occupations');
                }}
                className="inline-flex items-center justify-center gap-2 self-start px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors cursor-pointer"
              >
                <span>Explore Technical</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Non-Technical Workers Card */}
          <div className="group bg-white border border-slate-200 hover:border-blue-300 rounded-3xl overflow-hidden shadow-[0_12px_32px_-16px_rgba(11,31,58,0.1)] transition-all flex flex-col">
            <div className="bg-[#F0F7FF] overflow-hidden aspect-[4/3] sm:aspect-[16/10]">
              <img
                src={NONTECH_ILLUSTRATION}
                alt="Illustration of non-technical workers including a tailor, farmer, and cook"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            <div className="p-8 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <h3 className="font-display text-2xl font-bold text-[#0B1F3A]">
                  Non-Technical Workers
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  Farmers, tailors, cooks, drivers, beauticians, housekeeping workers, sales workers, care workers, and handicraft artisans.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('non_technical');
                  onNavigate('occupations');
                }}
                className="inline-flex items-center justify-center gap-2 self-start px-6 py-3 text-sm font-semibold text-[#0B1F3A] bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer"
              >
                <span>Explore Non-Technical</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS — 5-Step Horizontal Workflow */}
      <section id="how-it-works" className="bg-[#F5F9FF] border-y border-blue-100 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
              Five Simple Steps to Recognise Your Skills
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Minimum effort from you, intelligent understanding from AI, and a clear report ready for human verification.
            </p>
          </div>

          <div className="relative">
            {/* Horizontal Connecting Line (Desktop) */}
            <div
              className="hidden lg:block absolute top-11 left-[10%] right-[10%] h-0.5 bg-blue-200"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 relative z-10">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="bg-white border border-blue-100 rounded-2xl p-6 text-center flex flex-col items-center space-y-3 shadow-[0_8px_24px_-16px_rgba(11,31,58,0.12)]"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-blue-700 text-white flex items-center justify-center shadow-sm">
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <p className="text-xs font-mono font-semibold text-blue-700 tabular-nums">
                      Step {step.num}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#0B1F3A]">{step.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. KEY FEATURES */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-16 lg:py-20">
        <div className="max-w-2xl mb-12 space-y-3">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
            Built to Be Effortless
          </h2>
          <p className="text-base sm:text-lg text-slate-600">
            Thoughtful AI capabilities designed around real workers, not technical jargon.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 hover:border-blue-300 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">{feat.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. WHY SKILLPRO AI? */}
      <section id="about-preview" className="bg-[#F8FAFC] border-y border-slate-200 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
                Why SkillPro AI?
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Practical skills learned over years deserve fair recognition. We remove paperwork hurdles while keeping certified human assessors at the centre of every final decision.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 cursor-pointer pt-1"
              >
                <span>Learn more about our mission</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {reasons.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="bg-white border border-slate-200 rounded-2xl p-6 flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-display text-base font-bold text-[#0B1F3A]">{item.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. SAMPLE AI REPORT PREVIEW */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
              Simple Reports Anyone Can Understand
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Instead of confusing technical codes or lengthy forms, SkillPro AI shows workers a clear snapshot of what they know and the next step toward assessor review.
            </p>
            <p className="text-sm text-slate-500">
              Note: The preview on the right is an illustrative sample report and is not an official certification.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white border border-blue-200 rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(11,31,58,0.16)] space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-blue-700 text-white flex items-center justify-center shrink-0">
                    <Zap className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-blue-700">Illustrative Sample Report</p>
                    <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
                      Profession: Electrician
                    </h3>
                  </div>
                </div>
                <span className="text-sm font-semibold text-slate-700 tabular-nums">
                  Experience: 3 years
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <p className="text-sm font-bold text-[#0B1F3A]">Identified skills</p>
                  <ul className="space-y-2.5 text-sm text-slate-700">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                      <span>Basic electrical installation</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                      <span>Electrical connections</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                      <span>Safety awareness</span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#F0F7FF] border border-blue-100 space-y-1">
                    <p className="text-xs font-medium text-slate-500">Assessment status</p>
                    <p className="text-sm font-bold text-[#0B1F3A] flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                      <span>Awaiting practical verification</span>
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <p className="text-xs font-medium text-slate-500">Suggested competency</p>
                    <p className="text-sm font-bold text-[#0B1F3A]">
                      Provisional intermediate level
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3 text-xs text-slate-500">
                <span>Sample preview only — not an official certificate</span>
                <button
                  type="button"
                  onClick={() => onNavigate('results')}
                  className="font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                >
                  Open live sample report →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 pb-20">
        <div className="bg-gradient-to-br from-[#0B1F3A] via-[#102E5C] to-[#1D4ED8] rounded-3xl px-8 py-14 sm:px-12 sm:py-16 text-center text-white space-y-6 shadow-[0_24px_60px_-24px_rgba(11,31,58,0.45)]">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight max-w-2xl mx-auto">
            Your Experience Deserves Recognition.
          </h2>
          <p className="text-lg text-blue-100 max-w-xl mx-auto">
            Start your skill recognition journey with SkillPro AI.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-bold text-[#0B1F3A] bg-white hover:bg-blue-50 rounded-xl shadow-sm transition-colors cursor-pointer min-h-[54px]"
            >
              <span>Start Your Assessment</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
