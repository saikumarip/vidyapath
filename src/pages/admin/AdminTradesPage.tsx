import { Wrench, Sprout } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { NON_TECHNICAL_OCCUPATIONS, TECHNICAL_OCCUPATIONS } from '../../data/skillproCatalog';

export function AdminTradesPage() {
  const { workers, standards } = useSkillPro();

  const countFor = (occ: string) =>
    workers.filter((w) => w.occupation.toLowerCase() === occ.toLowerCase()).length;
  const standardFor = (occ: string) =>
    standards.find((s) => s.occupation.toLowerCase() === occ.toLowerCase());

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Trades & Occupations Catalog</h2>
        <p className="text-sm text-slate-600 mt-1">
          All supported technical and non-technical occupations linked to Qualification Packs.
        </p>
      </div>

      <section className="space-y-4">
        <h3 className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
          <Wrench className="w-5 h-5 text-blue-700" /> Technical Trades ({TECHNICAL_OCCUPATIONS.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TECHNICAL_OCCUPATIONS.map((occ) => {
            const std = standardFor(occ);
            return (
              <div key={occ} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5">
                <p className="font-display font-bold text-[#0B1F3A]">{occ}</p>
                <p className="text-xs font-mono text-slate-500">{std?.qpCode || std?.code || 'Mapped Pack'}</p>
                <p className="text-xs text-slate-600 pt-1 tabular-nums">
                  {std?.nsqfLevel || 'NSQF Level 3–4'} · <strong>{countFor(occ)}</strong> worker(s)
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
          <Sprout className="w-5 h-5 text-emerald-700" /> Non-Technical Professions ({NON_TECHNICAL_OCCUPATIONS.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {NON_TECHNICAL_OCCUPATIONS.map((occ) => {
            const std = standardFor(occ);
            return (
              <div key={occ} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5">
                <p className="font-display font-bold text-[#0B1F3A]">{occ}</p>
                <p className="text-xs font-mono text-slate-500">{std?.qpCode || std?.code || 'Mapped Pack'}</p>
                <p className="text-xs text-slate-600 pt-1 tabular-nums">
                  {std?.nsqfLevel || 'NSQF Level 3–4'} · <strong>{countFor(occ)}</strong> worker(s)
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
