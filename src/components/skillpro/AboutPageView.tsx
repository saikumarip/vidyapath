import { CheckCircle2, Mic, ShieldCheck, Users } from 'lucide-react';
import { HERO_IMAGES } from '../../data/skillproCatalog';

export function AboutPageView() {
  return (
    <div className="max-w-5xl mx-auto px-5 py-10 space-y-12">
      <div className="space-y-3 max-w-3xl">
        <p className="text-sm font-medium text-blue-800">
          Ministry of Skill Development and Entrepreneurship (MSDE) · Problem Statement ID 26242
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F3A]">
          About SKILLPRO AI
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed">
          An intelligent Recognition of Prior Learning (RPL) platform designed to help India’s informal workforce gain fair recognition for practical skills learned on the job—without complex forms or technical barriers.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 items-stretch">
        <img
          src={HERO_IMAGES.assessor}
          alt="Assessor reviewing wooden joinery work alongside a skilled carpenter"
          referrerPolicy="no-referrer"
          className="w-full h-full min-h-[240px] object-cover"
        />
        <div className="p-8 flex flex-col justify-center space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Minimum Input → Maximum AI Analysis → Simple Output
          </h2>
          <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
            Millions of electricians, plumbers, tailors, cooks, farmers, drivers, and care workers master their trade through years of real work. SKILLPRO AI lowers the barrier to assessment by listening in English, Telugu, or Hindi, mapping experience to NSQF standards behind the scenes, and presenting easy results for authorised human assessors to verify.
          </p>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <Mic className="w-6 h-6 text-emerald-700" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-[#0B1F3A]">1. Voice-First System</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            A worker can simply say, “I have been doing tailoring work for five years” instead of typing a lengthy form.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <CheckCircle2 className="w-6 h-6 text-blue-700" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-[#0B1F3A]">2. AI Simplifies Everything</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Workers see plain, friendly summaries of what they know and what to show next—never overwhelming technical jargon or confusing scores.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <Users className="w-6 h-6 text-[#0B1F3A]" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold text-[#0B1F3A]">3. One Platform for Everyone</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Both technical workers (electricians, welders, mechanics) and non-technical workers (tailors, farmers, cooks, care workers) use one clear, dignified experience.
          </p>
        </div>
      </section>

      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 sm:p-8 flex items-start gap-4">
        <ShieldCheck className="w-6 h-6 text-emerald-800 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1.5">
          <h2 className="font-display text-lg font-bold text-emerald-950">
            Responsible Human Assessor Governance
          </h2>
          <p className="text-sm text-emerald-900 leading-relaxed">
            SKILLPRO AI never issues certificates automatically based on AI output. All certification decisions—approval, bridge training recommendation, request for more evidence, or rejection—are made solely by authorised human assessors reviewing practical evidence.
          </p>
        </div>
      </div>
    </div>
  );
}
