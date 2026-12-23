import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, Loader2, ShieldCheck } from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { fetchCertificatesApi, recommendCertificateApi } from '../../lib/skillproApi';
import { statusLabel, statusTone } from '../../data/skillproCatalog';
import type { CertificateRecord } from '../../types/rpl';

export function AssessorCertificatesPage() {
  const { workers, session, showToast } = useSkillPro();

  const [certs, setCerts] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchCertificatesApi();
      setCerts(list);
    } catch (err: any) {
      setError(err?.message || 'Could not load certificate records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCerts();
  }, []);

  const certByWorker = new Map<string, CertificateRecord>();
  for (const c of certs) {
    certByWorker.set(c.workerId, c);
  }

  const eligibleWorkers = workers.filter((w) =>
    ['approved', 'ai_analyzed', 'under_review', 'submitted'].includes(w.assessmentStatus)
  );

  const handleRecommend = async (workerId: string) => {
    setSubmittingId(workerId);
    setError(null);
    try {
      const updated = await recommendCertificateApi(
        {
          workerId,
          assessorName: session?.displayName || 'Dr. Kavita Rao',
          remarks: 'Assessor verified practical skills and recommends official certificate issuance.',
        },
        'assessor'
      );
      setCerts((prev) => [updated, ...prev.filter((c) => c.workerId !== workerId)]);
      showToast('Certification recommendation submitted to issuing authority.');
    } catch (err: any) {
      setError(err?.message || 'Could not submit recommendation.');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Certificate Recommendations</h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Recommend verified workers for certification. Only authorised issuing personnel in the Admin Console can officially issue certificates.
        </p>
      </div>

      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-emerald-950">
          Separation of duties enforced: Assessors review practical evidence and <span className="font-semibold">recommend certification</span>. Official certificate numbers and digital signatures are issued exclusively by authorised issuing admins.
        </p>
      </div>

      {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded-xl">{error}</p>}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-700" /> Loading assessments…
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[700px]">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Worker</th>
                  <th className="px-5 py-3.5 font-semibold">Occupation</th>
                  <th className="px-5 py-3.5 font-semibold">Assessment</th>
                  <th className="px-5 py-3.5 font-semibold">Certificate Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {eligibleWorkers.map((worker) => {
                  const cert = certByWorker.get(worker.id);
                  const isIssued = cert?.verificationStatus === 'issued';
                  const isRecommended = cert?.verificationStatus === 'recommended';
                  return (
                    <tr key={worker.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#0B1F3A]">{worker.candidateName}</p>
                        <p className="text-xs font-mono text-slate-400">{worker.id}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {worker.occupation}
                        <span className="block text-xs text-slate-400">{worker.yearsExperience} yrs experience</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${statusTone(worker.assessmentStatus)}`}>
                          {statusLabel(worker.assessmentStatus)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {isIssued ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Issued · {cert.certificateNumber}
                          </span>
                        ) : isRecommended ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                            <Clock className="w-3.5 h-3.5" /> Recommended (Awaiting Admin)
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Not recommended yet</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isIssued ? (
                          <span className="text-xs font-semibold text-slate-400">Completed</span>
                        ) : (
                          <button
                            type="button"
                            disabled={submittingId === worker.id}
                            onClick={() => handleRecommend(worker.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white text-xs font-semibold cursor-pointer"
                          >
                            {submittingId === worker.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Award className="w-3.5 h-3.5" />
                            )}
                            <span>{isRecommended ? 'Re-send Recommendation' : 'Recommend Certification'}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
