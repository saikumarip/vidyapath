import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Edit3, Save, X } from 'lucide-react';
import { fetchAdminStatsApi, saveStandardApi } from '../../lib/skillproApi';
import type { AdminStats, AuditLogEntry, QualificationStandard } from '../../types/rpl';

interface AdminDashboardViewProps {
  standards: QualificationStandard[];
  onStandardSaved: (std: QualificationStandard) => void;
}

const PIE_COLORS = ['#1d4ed8', '#059669'];

export function AdminDashboardView({ standards, onStandardSaved }: AdminDashboardViewProps) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<QualificationStandard | null>(null);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchAdminStatsApi()
      .then((res) => {
        if (!alive) return;
        setStats(res.stats);
        setLogs(res.recentLogs || []);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const handleSaveStandard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaveMsg(null);
    try {
      const saved = await saveStandardApi(editing, 'admin');
      onStandardSaved(saved);
      setEditing(null);
      setSaveMsg(`Saved standard ${saved.code} (${saved.occupation}).`);
      window.setTimeout(() => setSaveMsg(null), 4000);
    } catch (err: any) {
      setSaveMsg(err?.message || 'Unable to save standard.');
    }
  };

  const categoryPie = stats
    ? [
        { name: 'Technical', value: stats.technicalCount },
        { name: 'Non-Technical', value: stats.nonTechnicalCount },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#0B1F3A]">Admin Dashboard</h1>
        <p className="text-slate-600 mt-1">
          Overview of registered workers, technical vs non-technical balance, assessment progress, and editable NSQF standards.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Workers</p>
          <p className="font-display text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
            {loading ? '—' : stats?.totalWorkers ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {stats ? `${stats.technicalCount} technical · ${stats.nonTechnicalCount} non-technical` : ''}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Pending Reviews</p>
          <p className="font-display text-3xl font-bold text-blue-800 mt-1 tabular-nums">
            {loading ? '—' : stats?.pendingReviews ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {stats?.evidenceRequestedCount ?? 0} awaiting extra proof
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Completed Assessments</p>
          <p className="font-display text-3xl font-bold text-emerald-700 mt-1 tabular-nums">
            {loading ? '—' : stats?.completedCount ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {stats?.approvedCount ?? 0} approved · {stats?.bridgeTrainingCount ?? 0} training
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">NSQF Standards</p>
          <p className="font-display text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
            {standards.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Editable occupation packs
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Occupation-wise workers</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.byOccupation || []} margin={{ top: 8, right: 12, left: -12, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="occupation" tick={{ fontSize: 11, fill: '#334155' }} angle={-20} textAnchor="end" interval={0} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#334155' }} />
                <Tooltip />
                <Bar dataKey="count" name="Workers" fill="#1e40af" radius={[6, 6, 0, 0]} />
                <Bar dataKey="approved" name="Approved" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Technical vs Non-Technical</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryPie} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={80} paddingAngle={3}>
                  {categoryPie.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 text-xs text-slate-700">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-blue-700 inline-block" /> Technical ({stats?.technicalCount ?? 0})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-600 inline-block" /> Non-Technical ({stats?.nonTechnicalCount ?? 0})
            </span>
          </div>
        </div>
      </div>

      {/* Editable NSQF Standards Module */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Manage NSQF Standards & Qualification Packs
            </h2>
            <p className="text-sm text-slate-500">
              Update NSQF levels, qualification pack codes, and titles anytime.
            </p>
          </div>
          {saveMsg && (
            <p className="text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              {saveMsg}
            </p>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs border-b border-slate-200">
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
                  <td className="py-3 px-4 font-medium text-[#0B1F3A]">{std.occupation}</td>
                  <td className="py-3 px-4 text-slate-600">{std.category === 'technical' ? 'Technical' : 'Non-Technical'}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{std.qpCode || std.code}</td>
                  <td className="py-3 px-4 text-slate-700">{std.nsqfLevel}</td>
                  <td className="py-3 px-4 tabular-nums text-slate-600">{std.units.length}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setEditing(JSON.parse(JSON.stringify(std)))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-800 hover:bg-blue-50 rounded-lg cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveStandard}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#0B1F3A]">Edit Standard: {editing.occupation}</h3>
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
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 outline-none focus:border-blue-700"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">QP Code</label>
                  <input
                    type="text"
                    value={editing.qpCode}
                    onChange={(e) => setEditing({ ...editing, qpCode: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">NSQF Level</label>
                  <input
                    type="text"
                    value={editing.nsqfLevel}
                    onChange={(e) => setEditing({ ...editing, nsqfLevel: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 outline-none focus:border-blue-700"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Sector</label>
                <input
                  type="text"
                  value={editing.sector}
                  onChange={(e) => setEditing({ ...editing, sector: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 outline-none focus:border-blue-700"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Recent Audit Log */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#0B1F3A]">Recent Activity Log</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-slate-500">No recent updates logged yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 text-sm">
            {logs.slice(0, 8).map((log) => (
              <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <span className="font-medium text-[#0B1F3A]">{log.details}</span>
                  <span className="text-xs text-slate-500 ml-2">by {log.actorEmail}</span>
                </div>
                <span className="text-xs font-mono text-slate-400 shrink-0 tabular-nums">
                  {new Date(log.createdAt).toLocaleDateString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
