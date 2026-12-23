import { useState } from 'react';
import { Edit3, Save, X } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import type { QualificationStandard } from '../../types/rpl';

export function AdminStandardsPage() {
  const { standards, saveStandard } = useSkillPro();
  const [editing, setEditing] = useState<QualificationStandard | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      await saveStandard(editing);
      setEditing(null);
    } catch (err: any) {
      setError(err?.message || 'Unable to save standard.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">NSQF Standards & Qualification Packs</h2>
        <p className="text-sm text-slate-600 mt-1">
          Update occupational pack titles, QP codes, NSQF levels, and sectors used during AI skill mapping.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[680px]">
            <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Occupation</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">QP Code</th>
                <th className="py-3 px-4 font-semibold">NSQF Level</th>
                <th className="py-3 px-4 font-semibold">Units</th>
                <th className="py-3 px-4 font-semibold text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {standards.map((std) => (
                <tr key={std.code} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-semibold text-[#0B1F3A]">{std.occupation}</td>
                  <td className="py-3 px-4 text-slate-600">
                    {std.category === 'technical' ? 'Technical' : 'Non-Technical'}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{std.qpCode || std.code}</td>
                  <td className="py-3 px-4 text-slate-700">{std.nsqfLevel}</td>
                  <td className="py-3 px-4 tabular-nums text-slate-600">{std.units.length}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setEditing(JSON.parse(JSON.stringify(std)));
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#0B1F3A]">Edit: {editing.occupation}</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Standard Title</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 outline-none focus:border-blue-700"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">QP Code</label>
                  <input
                    type="text"
                    required
                    value={editing.qpCode}
                    onChange={(e) => setEditing({ ...editing, qpCode: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-300 outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">NSQF Level</label>
                  <input
                    type="text"
                    required
                    value={editing.nsqfLevel}
                    onChange={(e) => setEditing({ ...editing, nsqfLevel: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 outline-none focus:border-blue-700"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Sector</label>
                <input
                  type="text"
                  value={editing.sector}
                  onChange={(e) => setEditing({ ...editing, sector: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 outline-none focus:border-blue-700"
                />
              </div>
            </div>

            {error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving…' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
