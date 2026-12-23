import { useState } from 'react';
import { Printer } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { statusLabel, statusTone } from '../../data/skillproCatalog';
import { ResultsPageView } from '../../components/skillpro/ResultsPageView';

export function AssessorReportsPage() {
  const { workers, activeWorker, setActiveWorkerId, language } = useSkillPro();
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Final Assessment Reports</h2>
          <p className="text-sm text-slate-600 mt-1">
            Inspect or print worker-ready RPL reports showing AI summaries and human assessor remarks.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 rounded-xl cursor-pointer no-print"
        >
          <Printer className="w-4 h-4" />
          <span>Print Selected</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden no-print">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[680px]">
            <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Candidate</th>
                <th className="py-3 px-4 font-semibold">Occupation</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Assessor</th>
                <th className="py-3 px-4 font-semibold text-right">Preview</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workers.map((w) => (
                <tr key={w.id} className={w.id === activeWorker.id ? 'bg-blue-50/50' : 'hover:bg-slate-50'}>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#0B1F3A]">{w.candidateName}</p>
                    <p className="text-xs font-mono text-slate-400">{w.id}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{w.occupation}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2.5 py-1 rounded-lg border text-xs font-semibold ${statusTone(w.assessmentStatus)}`}>
                      {statusLabel(w.assessmentStatus)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{w.assessorName || 'Pending'}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveWorkerId(w.id);
                        setPreviewOpen(true);
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                    >
                      Open Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {(previewOpen || activeWorker) && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <ResultsPageView
            language={language}
            worker={activeWorker}
            onRunAnalysis={() => {}}
            onUploadMore={() => {}}
          />
        </div>
      )}
    </div>
  );
}
