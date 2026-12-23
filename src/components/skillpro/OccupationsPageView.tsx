import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  NON_TECHNICAL_OCCUPATIONS,
  TECHNICAL_OCCUPATIONS,
  UI_COPY,
  getOccupationCategory,
} from '../../data/skillproCatalog';
import type { WorkerCategory, WorkerLanguage } from '../../types/rpl';
import { OccupationIcon } from './OccupationIcon';
import { VoiceMicButton } from './VoiceMicButton';

interface OccupationsPageViewProps {
  language: WorkerLanguage;
  selectedOccupation: string;
  initialFilter?: 'all' | WorkerCategory;
  onSelectOccupation: (occupation: string, category: WorkerCategory) => void;
  onContinue: () => void;
}

export function OccupationsPageView({
  language,
  selectedOccupation,
  initialFilter = 'all',
  onSelectOccupation,
  onContinue,
}: OccupationsPageViewProps) {
  const copy = UI_COPY[language] || UI_COPY.en;
  const [filter, setFilter] = useState<'all' | WorkerCategory>(initialFilter);
  const [customText, setCustomText] = useState('');

  const showTech = filter === 'all' || filter === 'technical';
  const showNonTech = filter === 'all' || filter === 'non_technical';

  const handlePickCustom = () => {
    const clean = customText.trim();
    if (!clean) return;
    onSelectOccupation(clean, getOccupationCategory(clean));
    onContinue();
  };

  return (
    <div className="max-w-6xl mx-auto px-5 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-[#0B1F3A]">Select your work</h1>
          <p className="text-slate-600 text-base">
            Tap your occupation below, or tell us in your own words.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 self-start">
          {([
            ['all', 'All (17)'],
            ['technical', 'Technical (8)'],
            ['non_technical', 'Non-Technical (9)'],
          ] as const).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setFilter(val)}
              className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                filter === val ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom occupation input */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <input
          type="text"
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          placeholder="Don't see your job? Type it here (e.g. Painter, Weaver, Baker)…"
          className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-300 text-base focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none"
        />
        <div className="flex items-center gap-2 shrink-0">
          <VoiceMicButton
            language={language}
            size="icon"
            onTranscript={(text) => setCustomText(text)}
          />
          <button
            type="button"
            onClick={handlePickCustom}
            disabled={!customText.trim()}
            className="px-5 py-3 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:bg-slate-300 rounded-xl cursor-pointer transition-colors min-h-[48px]"
          >
            Use This Job
          </button>
        </div>
      </div>

      {showTech && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">{copy.technicalTitle}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {TECHNICAL_OCCUPATIONS.map((occ) => {
              const active = selectedOccupation.toLowerCase() === occ.toLowerCase();
              return (
                <button
                  key={occ}
                  type="button"
                  onClick={() => onSelectOccupation(occ, 'technical')}
                  className={`p-5 rounded-2xl border text-left transition-colors cursor-pointer flex flex-col justify-between gap-4 min-h-[116px] ${
                    active
                      ? 'bg-blue-800 text-white border-blue-800'
                      : 'bg-white text-[#0B1F3A] border-slate-200 hover:border-blue-400 hover:bg-blue-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        active ? 'bg-white/15 text-white' : 'bg-blue-50 text-blue-800'
                      }`}
                    >
                      <OccupationIcon occupation={occ} className="w-5 h-5" />
                    </span>
                    {active && <Check className="w-5 h-5 text-white" aria-hidden="true" />}
                  </div>
                  <span className="font-display text-base font-semibold leading-tight">{occ}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {showNonTech && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">{copy.nonTechnicalTitle}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {NON_TECHNICAL_OCCUPATIONS.map((occ) => {
              const active = selectedOccupation.toLowerCase() === occ.toLowerCase();
              return (
                <button
                  key={occ}
                  type="button"
                  onClick={() => onSelectOccupation(occ, 'non_technical')}
                  className={`p-5 rounded-2xl border text-left transition-colors cursor-pointer flex flex-col justify-between gap-4 min-h-[116px] ${
                    active
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-[#0B1F3A] border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        active ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-800'
                      }`}
                    >
                      <OccupationIcon occupation={occ} className="w-5 h-5" />
                    </span>
                    {active && <Check className="w-5 h-5 text-white" aria-hidden="true" />}
                  </div>
                  <span className="font-display text-base font-semibold leading-tight">{occ}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <div className="sticky bottom-4 flex justify-end pointer-events-none">
        <button
          type="button"
          onClick={onContinue}
          disabled={!selectedOccupation}
          className="pointer-events-auto inline-flex items-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 disabled:bg-slate-300 rounded-xl shadow-lg cursor-pointer transition-colors min-h-[52px]"
        >
          <span>Continue with {selectedOccupation || 'selected job'}</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
