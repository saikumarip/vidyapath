import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Mic,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wrench,
  Sprout,
} from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';

export function HomePage() {
  const navigate = useNavigate();
  const { language, setOccupationFilter, loginAsRole } = useSkillPro();

  const heroCopy =
    language === 'te'
      ? {
          title: 'మీ నైపుణ్యాలు ముఖ్యం. AI వాటిని గుర్తిస్తుంది.',
          desc: 'మీ పని అనుభవాన్ని సులభంగా నమోదు చేయండి. వాయిస్, ఫోటో లేదా చిన్న వివరంతో మీ నైపుణ్య నివేదిక పొందండి.',
          cta: 'మూల్యాంకనం ప్రారంభించండి',
          secondary: 'ఇది ఎలా పనిచేస్తుంది',
        }
      : language === 'hi'
        ? {
            title: 'आपके कौशल मायने रखते हैं। AI इन्हें पहचान दिलाता है।',
            desc: 'बिना किसी जटिल फॉर्म के अपने काम के अनुभव को पहचान दिलाएं। बोलकर या फोटो जोड़कर आसान रिपोर्ट पाएं।',
            cta: 'मूल्यांकन शुरू करें',
            secondary: 'यह कैसे काम करता है',
          }
        : {
            title: 'Your Skills Matter. Let AI Recognise Them.',
            desc: 'An intelligent platform that helps technical and non-technical workers identify, assess and document their practical skills.',
            cta: 'Login / Sign In',
            secondary: 'Create New Account / Register',
          };

  const quickOpenPortal = (role: 'worker' | 'assessor' | 'admin') => {
    loginAsRole(role);
    navigate(`/${role}/dashboard`);
  };

  return (
    <div className="bg-white text-[#0B1F3A]">
      {/* Compact Hero */}
      <section className="bg-gradient-to-b from-[#F0F7FF] via-white to-white border-b border-slate-200/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 text-center">
          <div className="space-y-6 flex flex-col items-center">
            <p className="text-sm font-semibold text-blue-700">
              MSDE · Recognition of Prior Learning Platform
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0B1F3A] leading-[1.08] max-w-3xl">
              {heroCopy.title}
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed max-w-2xl">
              {heroCopy.desc}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 rounded-xl shadow-sm transition-colors min-h-[50px]"
              >
                <span>{heroCopy.cta}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-blue-800 bg-white border-2 border-blue-200 hover:bg-blue-50 rounded-xl transition-colors min-h-[50px]"
              >
                <span>{heroCopy.secondary}</span>
              </Link>
            </div>

            <div className="pt-5 border-t border-blue-100 flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5 text-sm font-medium text-slate-700 w-full max-w-2xl">
              <span className="inline-flex items-center gap-1.5">
                <Mic className="w-4 h-4 text-blue-700" aria-hidden="true" /> Voice-First Input
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-700" aria-hidden="true" /> Gemini AI Analysis
              </span>
              <Link to="/verify-certificate" className="inline-flex items-center gap-1.5 text-blue-700 hover:underline font-semibold">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" /> Verify Certificate
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Focused Role Portals + Category Entry */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* Two quick trade category links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            type="button"
            onClick={() => {
              setOccupationFilter('technical');
              navigate('/professions');
            }}
            className="group text-left bg-white border border-slate-200 hover:border-blue-400 rounded-2xl p-6 flex items-start gap-4 transition-all cursor-pointer shadow-xs"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Wrench className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1 flex-1 min-w-0">
              <h2 className="font-display text-xl font-bold text-[#0B1F3A] flex items-center justify-between">
                <span>Technical Workers</span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors" />
              </h2>
              <p className="text-sm text-slate-600">
                Electricians, plumbers, mechanics, welders, carpenters, technicians, and construction workers.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setOccupationFilter('non_technical');
              navigate('/professions');
            }}
            className="group text-left bg-white border border-slate-200 hover:border-blue-400 rounded-2xl p-6 flex items-start gap-4 transition-all cursor-pointer shadow-xs"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <Sprout className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1 flex-1 min-w-0">
              <h2 className="font-display text-xl font-bold text-[#0B1F3A] flex items-center justify-between">
                <span>Non-Technical Workers</span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 transition-colors" />
              </h2>
              <p className="text-sm text-slate-600">
                Farmers, tailors, cooks, drivers, beauticians, housekeeping, sales, care, and office assistants.
              </p>
            </div>
          </button>
        </div>

        {/* Role Workspaces Gateway */}
        <div className="bg-[#F5F9FF] border border-blue-100 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
                Open Your Workspace
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Separate, role-based dashboards with sidebar navigation for Workers, Assessors, and Administrators.
              </p>
            </div>
            <Link to="/login" className="text-sm font-semibold text-blue-700 hover:underline">
              Sign in with account →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <UserCheck className="w-6 h-6 text-blue-700" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">Worker Portal</h3>
                <p className="text-sm text-slate-600">
                  Voice input, simple assessment, photo uploads, AI report, and training guidance.
                </p>
              </div>
              <button
                type="button"
                onClick={() => quickOpenPortal('worker')}
                className="w-full py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl cursor-pointer"
              >
                Open Worker Dashboard
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <ClipboardCheck className="w-6 h-6 text-emerald-700" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">Assessor Console</h3>
                <p className="text-sm text-slate-600">
                  Review applications, check uploaded proof, complete practical checklists, and record decisions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => quickOpenPortal('assessor')}
                className="w-full py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl cursor-pointer"
              >
                Open Assessor Console
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <FileText className="w-6 h-6 text-[#0B1F3A]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">Admin Console</h3>
                <p className="text-sm text-slate-600">
                  Manage workers, trades, editable NSQF qualification standards, and analytics reports.
                </p>
              </div>
              <button
                type="button"
                onClick={() => quickOpenPortal('admin')}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 rounded-xl cursor-pointer"
              >
                Open Admin Console
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>AI assists with analysis only — official RPL certification decisions are always made by authorised human assessors.</span>
          </p>
        </div>
      </section>
    </div>
  );
}
