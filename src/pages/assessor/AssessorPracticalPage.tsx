import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Save } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { createChecklistForStandard, findStandardForOccupation } from '../../data/skillproCatalog';
import type { ChecklistEntry, RubricRating } from '../../types/rpl';

export function AssessorPracticalPage() {
  const navigate = useNavigate();
  const { workers, activeWorker, setActiveWorkerId, standards, persistWorker } = useSkillPro();

  const [checklist, setChecklist] = useState<ChecklistEntry[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (activeWorker.checklist && activeWorker.checklist.length > 0) {
      setChecklist(activeWorker.checklist);
    } else {
      setChecklist(createChecklistForStandard(findStandardForOccupation(activeWorker.occupation, standards)));
    }
  }, [activeWorker.id, activeWorker.occupation, standards]);

  const updateRating = (idx: number, rating: RubricRating) => {
    setChecklist((prev) => prev.map((c, i) => (i === idx ? { ...c, rating } : c)));
  };

  const updateNote = (idx: number, note: string) => {
    setChecklist((prev) => prev.map((c, i) => (i === idx ? { ...c, note } : c)));
  };

  const handleSave = async (goNext = false) => {
    setSaving(true);
    try {
      await persistWorker({
        ...activeWorker,
        checklist,
        assessmentStatus:
          ['approved', 'bridge_training', 'rejected'].includes(activeWorker.assessmentStatus)
            ? activeWorker.assessmentStatus
            : 'under_review',
        updatedAt: new Date().toISOString(),
      });
      if (goNext) navigate('/assessor/decisions');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Practical Assessment Checklist</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Record real hands-on observations for {activeWorker.candidateName} ({activeWorker.occupation}).
          </p>
        </div>
        <select
          aria-label="Select worker"
          value={activeWorker.id}
          onChange={(e) => setActiveWorkerId(e.target.value)}
          className="min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm bg-white font-medium"
        >
          {workers.map((w) => (
            <option key={w.id} value={w.id}>
              {w.candidateName} — {w.occupation}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        {checklist.map((item, idx) => (
          <div key={`${item.unitCode}-${idx}`} className="p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#0B1F3A]">
                {item.unitCode} · {item.label}
                {item.safetyCritical && <span className="text-xs text-red-700 ml-2">(Safety Critical)</span>}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(['competent', 'developing', 'not_observed'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => updateRating(idx, r)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      item.rating === r
                        ? r === 'competent'
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : r === 'developing'
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'bg-slate-700 text-white border-slate-700'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {r === 'competent' ? 'Competent' : r === 'developing' ? 'Needs Practice' : 'Not Observed'}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={item.note}
              onChange={(e) => updateNote(idx, e.target.value)}
              placeholder="Write practical observation note…"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 focus:border-blue-700 outline-none"
            />
          </div>
        ))}

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Checklist</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl cursor-pointer"
          >
            <span>Save & Go to Final Decision</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
