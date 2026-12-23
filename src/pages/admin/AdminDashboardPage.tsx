import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
import { ArrowRight } from 'lucide-react';
import { fetchAdminStatsApi } from '../../lib/skillproApi';
import { useSkillPro } from '../../context/SkillProContext';
import type { AdminStats } from '../../types/rpl';

const PIE_COLORS = ['#1d4ed8', '#059669'];

export function AdminDashboardPage() {
  const { standards, workers } = useSkillPro();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchAdminStatsApi()
      .then((res) => {
        if (!alive) return;
        setStats(res.stats);
      })
      .catch(() => {
        if (alive) setError('Showing locally computed overview because server analytics could not be reached.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const techCount = stats?.technicalCount ?? workers.filter((w) => w.category === 'technical').length;
  const nonTechCount = stats?.nonTechnicalCount ?? workers.filter((w) => w.category === 'non_technical').length;
  const total = stats?.totalWorkers ?? workers.length;
  const pending =
    stats?.pendingReviews ??
    workers.filter((w) => !['approved', 'bridge_training', 'rejected'].includes(w.assessmentStatus)).length;
  const approved = stats?.approvedCount ?? workers.filter((w) => w.assessmentStatus === 'approved').length;

  const pieData = [
    { name: 'Technical', value: techCount },
    { name: 'Non-Technical', value: nonTechCount },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Admin Command Overview</h2>
          <p className="text-sm text-slate-600 mt-1">
            Monitor technical and non-technical workers, review throughput, and NSQF standards.
          </p>
        </div>
        <Link
          to="/admin/standards"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-blue-900 rounded-xl"
        >
          <span>Manage Standards</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs px-4 py-2.5 rounded-xl">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Workers</p>
          <p className="font-display text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">{loading ? '—' : total}</p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">{techCount} tech · {nonTechCount} non-tech</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Pending Reviews</p>
          <p className="font-display text-3xl font-bold text-blue-700 mt-1 tabular-nums">{loading ? '—' : pending}</p>
          <p className="text-xs text-slate-500 mt-1">Awaiting human assessor</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Approved</p>
          <p className="font-display text-3xl font-bold text-emerald-700 mt-1 tabular-nums">{loading ? '—' : approved}</p>
          <p className="text-xs text-slate-500 mt-1">Verified assessments</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">NSQF Standards</p>
          <p className="font-display text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">{standards.length}</p>
          <p className="text-xs text-slate-500 mt-1">Editable qualification packs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 min-w-0">
          <h3 className="font-display text-lg font-bold text-[#0B1F3A]">Workers by Occupation</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.byOccupation || []} margin={{ top: 8, right: 12, left: -14, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="occupation" tick={{ fontSize: 11, fill: '#334155' }} angle={-20} textAnchor="end" interval={0} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#334155' }} />
                <Tooltip />
                <Bar dataKey="count" name="Workers" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="approved" name="Approved" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[#0B1F3A]">Category Split</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={80} paddingAngle={3}>
                  {pieData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 text-xs text-slate-700">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-blue-700 inline-block" /> Technical ({techCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-600 inline-block" /> Non-Tech ({nonTechCount})
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
