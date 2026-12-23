import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileText,
  Layers,
  Mic,
  ShieldCheck,
  Sparkles,
  Upload,
  WifiOff,
  Globe2,
  CheckCircle2,
} from 'lucide-react';

export function HowItWorksPage() {
  const steps = [
    {
      num: '01',
      title: 'Tell Us Your Work',
      desc: 'Workers speak in English, Telugu, or Hindi or type a short note. No lengthy forms or technical jargon.',
      icon: Mic,
    },
    {
      num: '02',
      title: 'Upload Simple Proof',
      desc: 'Optionally attach a photo of finished work, a past letter, certificate, or short clip directly from a phone.',
      icon: Upload,
    },
    {
      num: '03',
      title: 'Gemini AI Analyses Skills',
      desc: 'Server-side AI reads descriptions and attached evidence to identify practical skills and highlight gaps.',
      icon: Sparkles,
    },
    {
      num: '04',
      title: 'Match NSQF Standards',
      desc: 'Competencies are mapped transparently against weighted NSQF Qualification Packs maintained by administrators.',
      icon: Layers,
    },
    {
      num: '05',
      title: 'Human Assessor Verifies',
      desc: 'An authorised human assessor inspects evidence, checks practical skills, and records the final certification decision.',
      icon: ShieldCheck,
    },
  ];

  const pillars = [
    { title: 'Offline-Friendly Drafts', desc: 'Saves worker drafts locally when internet is weak and syncs once back online.', icon: WifiOff },
    { title: 'Multilingual Voice First', desc: 'Built for English, Telugu, and Hindi with read-aloud report playback.', icon: Globe2 },
    { title: 'Simple Jargon-Free Reports', desc: 'Workers see clear strengths, items to check, and helpful short training.', icon: FileText },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-semibold text-blue-700">How SkillPro AI Works</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1F3A]">
          Five Simple Steps from Experience to Verified Report
        </h1>
        <p className="text-base sm:text-lg text-slate-600">
          Minimum effort from the worker, structured analysis from AI, and trusted final sign-off from human assessors.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.num} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="font-mono text-xs font-bold text-blue-700">{s.num}</span>
              </div>
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">{s.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
              <Icon className="w-6 h-6 text-blue-700" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">{p.title}</h3>
              <p className="text-sm text-slate-600">{p.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Illustrative sample preview card */}
      <div className="bg-white border border-blue-200 rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="space-y-3 max-w-xl">
          <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
            Illustrative Sample Report (Not Official Certification)
          </p>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Electrician · 3 Years Experience
          </h2>
          <ul className="space-y-1.5 text-sm text-slate-700">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Basic electrical installation</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Electrical connections & wiring</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-600" /> Electrical safety practices — awaiting practical check</li>
          </ul>
          <p className="text-xs text-slate-500">
            Status: Awaiting practical verification · Suggested: Provisional intermediate level
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 rounded-xl"
          >
            <span>Start Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/professions"
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1F3A] border border-slate-200 hover:bg-slate-50 rounded-xl"
          >
            Browse Professions
          </Link>
        </div>
      </div>
    </div>
  );
}
