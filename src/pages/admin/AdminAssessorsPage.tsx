import { useMemo } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';

const SAMPLE_ASSESSORS = [
  { name: 'Dr. Kavita Rao', sector: 'Power & Electrical', region: 'Hyderabad', status: 'Active' },
  { name: 'Rajeshwar Verma', sector: 'Apparel & Tailoring', region: 'Jaipur', status: 'Active' },
  { name: 'Suresh Nair', sector: 'Agriculture & Allied', region: 'Kochi', status: 'Active' },
  { name: 'Meenakshi Iyer', sector: 'Automotive & Mechanical', region: 'Chennai', status: 'Active' },
];

export function AdminAssessorsPage() {
  const { workers } = useSkillPro();

  const reviewCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const w of workers) {
      if (w.assessorName) {
        counts[w.assessorName] = (counts[w.assessorName] || 0) + 1;
      }
    }
    return counts;
  }, [workers]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Authorised Assessors Directory</h2>
        <p className="text-sm text-slate-600 mt-1">
          Sample panel of authorised assessors responsible for final human verification decisions.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[600px]">
            <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Assessor</th>
                <th className="py-3 px-4 font-semibold">Sector Focus</th>
                <th className="py-3 px-4 font-semibold">Region</th>
                <th className="py-3 px-4 font-semibold">Reviewed Cases</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SAMPLE_ASSESSORS.map((a) => (
                <tr key={a.name} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 flex items-center gap-2.5 font-semibold text-[#0B1F3A]">
                    <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{a.name}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{a.sector}</td>
                  <td className="py-3.5 px-4 text-slate-600">{a.region}</td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700">
                    {reviewCounts[a.name] || 0}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-block px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Note: Assessor roster above is clearly labelled sample data for demonstration. Live review counts update automatically as decisions are submitted.
      </p>
    </div>
  );
}
