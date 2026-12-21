import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AFTER_10TH_TRACKS, AFTER_INTER_TRACKS } from '../data/catalog';
import type { PageKey } from '../types/portal';

interface PathwaysViewProps {
  onNavigate: (page: PageKey, queryPreset?: string) => void;
}

export const After10thView: React.FC<PathwaysViewProps> = ({ onNavigate }) => {
  const [selectedCode, setSelectedCode] = useState<string>('ALL');

  const filtered =
    selectedCode === 'ALL'
      ? AFTER_10TH_TRACKS
      : AFTER_10TH_TRACKS.filter((t) => t.code === selectedCode);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-emerald-700">Stage 1 · Post-SSC Decision Guide</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Academic Streams After Class 10
          </h1>
          <p className="mt-3 text-slate-600 text-base leading-relaxed">
            Compare MPC, BiPC, Polytechnic Diploma, Arts, and Commerce by core subjects,
            eligibility, entrance exams, and long-term career pathways.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter After 10th streams"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
        >
          {['ALL', 'MPC', 'BiPC', 'Diploma', 'Arts (HEC)', 'Commerce (MEC/CEC)'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSelectedCode(tab)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCode === tab
                  ? 'bg-white text-sky-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'ALL' ? 'All 5 Streams' : tab}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.map((track) => (
          <article
            key={track.id}
            className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-sky-700">
                    {track.code} · {track.duration}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                    {track.title}
                  </h2>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{track.summary}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900">Core Subjects</h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                    {track.coreSubjects.map((subj) => (
                      <li key={subj} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{subj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-900">Higher Study &amp; Careers</h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                    {track.nextSteps.map((step) => (
                      <li key={step} className="flex items-start gap-2">
                        <ArrowRight className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1.5">
                <p>
                  <span className="font-semibold text-slate-800">Eligibility:</span>{' '}
                  {track.eligibility}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold text-slate-800">Key Exams:</span>
                  {track.keyExams.map((ex, idx) => (
                    <React.Fragment key={ex}>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('exams', ex.split(' ')[0].replace(/[^a-zA-Z]/g, ''))
                        }
                        className="text-sky-700 hover:text-sky-900 hover:underline font-medium cursor-pointer"
                      >
                        {ex}
                      </button>
                      {idx < track.keyExams.length - 1 && (
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onNavigate('after-inter')}
                className="text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                See Degree Options After 12th
              </button>
              <button
                type="button"
                onClick={() => onNavigate('exams')}
                className="px-3.5 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 transition-colors cursor-pointer"
              >
                View Entrance Exams
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const AfterIntermediateView: React.FC<PathwaysViewProps> = ({ onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const filtered =
    selectedCategory === 'ALL'
      ? AFTER_INTER_TRACKS
      : AFTER_INTER_TRACKS.filter((t) => t.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-sky-700">Stage 2 · Post-10+2 Degree Explorer</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Courses &amp; Pathways After Intermediate
          </h1>
          <p className="mt-3 text-slate-600 text-base leading-relaxed">
            Evaluate B.Tech engineering, Medical &amp; Allied Health, Honours Degrees, and
            statutory Professional Courses with required 10+2 stream prerequisites.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter After Intermediate categories"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
        >
          {['ALL', 'B.Tech', 'Medical', 'Degree', 'Professional'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSelectedCategory(tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === tab
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'ALL' ? 'All Tracks' : tab}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.map((track) => (
          <article
            key={track.id}
            className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-emerald-700">
                  {track.category} · {track.duration}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                  {track.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Required 10+2 Stream: {track.requiredStream}
                </p>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{track.summary}</p>

              <div className="pt-2 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-900">Major Programs</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {track.programs.map((prog) => (
                    <li key={prog} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                      <span>{prog}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold text-slate-800">Entrance Exams:</span>
                  {track.keyExams.map((ex, idx) => (
                    <React.Fragment key={ex}>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('exams', ex.split(' ')[0].replace(/[^a-zA-Z]/g, ''))
                        }
                        className="text-sky-700 hover:text-sky-900 hover:underline font-medium cursor-pointer"
                      >
                        {ex}
                      </button>
                      {idx < track.keyExams.length - 1 && (
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
                <p>
                  <span className="font-semibold text-slate-800">Career Scope:</span>{' '}
                  {track.careerScope}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
              >
                Inspect Fee &amp; Salary Details
              </button>
              <button
                type="button"
                onClick={() => onNavigate('colleges')}
                className="px-3.5 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 transition-colors cursor-pointer"
              >
                Browse Colleges
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
