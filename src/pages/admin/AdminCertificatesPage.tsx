import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Ban,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { fetchCertificatesApi, issueCertificateApi, revokeCertificateApi } from '../../lib/skillproApi';
import { downloadCertificatePdf } from '../../lib/certificatePdf';
import { findStandardForOccupation } from '../../data/skillproCatalog';
import type { CertificateRecord } from '../../types/rpl';

export function AdminCertificatesPage() {
  const { workers, standards, showToast } = useSkillPro();

  const [certs, setCerts] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [issuingAuthority, setIssuingAuthority] = useState('Director, RPL Certification Cell');
  const [issuingOrganisation, setIssuingOrganisation] = useState('SkillPro AI · MSDE Authorised Issuing Authority');
  const [nsqfLevel, setNsqfLevel] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchCertificatesApi();
      setCerts(list);
    } catch (err: any) {
      setError(err?.message || 'Unable to load certificates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCerts();
  }, []);

  useEffect(() => {
    if (!selectedWorkerId && workers.length > 0) {
      const firstRec = certs.find((c) => c.verificationStatus === 'recommended');
      const targetId = firstRec?.workerId || workers[0].id;
      setSelectedWorkerId(targetId);
      const w = workers.find((x) => x.id === targetId);
      if (w) {
        setNsqfLevel(findStandardForOccupation(w.occupation, standards).nsqfLevel);
      }
    }
  }, [certs, workers, standards, selectedWorkerId]);

  const handleWorkerChange = (workerId: string) => {
    setSelectedWorkerId(workerId);
    const w = workers.find((x) => x.id === workerId);
    if (w) {
      setNsqfLevel(findStandardForOccupation(w.occupation, standards).nsqfLevel);
    }
  };

  const handleIssue = async (workerId: string) => {
    if (!issuingAuthority.trim()) {
      setError('Please enter the authorised issuing authority name.');
      return;
    }
    setBusyId(workerId);
    setError(null);
    try {
      const issued = await issueCertificateApi(
        {
          workerId,
          issuingAuthority: issuingAuthority.trim(),
          issuingOrganisation: issuingOrganisation.trim(),
          nsqfLevel: nsqfLevel.trim(),
          remarks: 'Officially issued by authorised issuing personnel.',
        },
        'admin'
      );
      setCerts((prev) => [issued, ...prev.filter((c) => c.workerId !== workerId)]);
      showToast(`Issued certificate ${issued.certificateNumber}.`);
    } catch (err: any) {
      setError(err?.message || 'Could not issue certificate.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRevoke = async (certNumber: string) => {
    setBusyId(certNumber);
    setError(null);
    try {
      const updated = await revokeCertificateApi(certNumber, 'admin');
      setCerts((prev) => prev.map((c) => (c.certificateNumber === certNumber ? updated : c)));
      showToast(`Certificate ${certNumber} revoked.`);
    } catch (err: any) {
      setError(err?.message || 'Could not revoke certificate.');
    } finally {
      setBusyId(null);
    }
  };

  const recommendedList = certs.filter((c) => c.verificationStatus === 'recommended');
  const issuedCount = certs.filter((c) => c.verificationStatus === 'issued').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Official Certificate Issuance</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Authorised issuing personnel review recommendations, assign official certificate numbers, issue PDFs, or revoke certificates.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
            {recommendedList.length} Pending
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
            {issuedCount} Issued
          </span>
        </div>
      </div>

      {/* Issue New / Promote Certificate Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-blue-700" />
          <h3 className="font-display font-bold text-base text-[#0B1F3A]">Issue Official Certificate</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="space-y-1">
            <label htmlFor="adm-cert-worker" className="block text-xs font-semibold text-slate-600">
              Worker
            </label>
            <select
              id="adm-cert-worker"
              value={selectedWorkerId}
              onChange={(e) => handleWorkerChange(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm bg-white outline-none"
            >
              {workers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.candidateName} ({w.occupation})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="adm-cert-auth" className="block text-xs font-semibold text-slate-600">
              Issuing Authority *
            </label>
            <input
              id="adm-cert-auth"
              type="text"
              value={issuingAuthority}
              onChange={(e) => setIssuingAuthority(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="adm-cert-org" className="block text-xs font-semibold text-slate-600">
              Issuing Organisation
            </label>
            <input
              id="adm-cert-org"
              type="text"
              value={issuingOrganisation}
              onChange={(e) => setIssuingOrganisation(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="adm-cert-nsqf" className="block text-xs font-semibold text-slate-600">
              Verified NSQF Level
            </label>
            <input
              id="adm-cert-nsqf"
              type="text"
              value={nsqfLevel}
              onChange={(e) => setNsqfLevel(e.target.value)}
              placeholder="e.g. NSQF Level 4"
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          disabled={!selectedWorkerId || busyId === selectedWorkerId}
          onClick={() => handleIssue(selectedWorkerId)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-blue-900 disabled:bg-slate-400 text-white text-sm font-semibold cursor-pointer"
        >
          {busyId === selectedWorkerId ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4" />}
          <span>Issue Official Certificate</span>
        </button>

        {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-2.5 rounded-xl">{error}</p>}
      </div>

      {/* Registry Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#0B1F3A]">Certificate Registry</h3>
          <Link to="/verify-certificate" className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1">
            <ExternalLink className="w-3.5 h-3.5" /> Open Public Verifier
          </Link>
        </div>

        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-blue-700" /> Loading certificate registry…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[780px]">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Certificate ID</th>
                  <th className="px-5 py-3 font-semibold">Worker & Trade</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Issued By / Date</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {certs.map((cert) => (
                  <tr key={cert.certificateNumber} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#0B1F3A]">
                      {cert.certificateNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0B1F3A]">{cert.workerName}</p>
                      <p className="text-xs text-slate-500">
                        {cert.occupation}
                        {cert.nsqfLevel ? ` · ${cert.nsqfLevel}` : ''}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      {cert.verificationStatus === 'issued' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Issued
                        </span>
                      ) : cert.verificationStatus === 'revoked' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 text-red-800 text-xs font-semibold">
                          <Ban className="w-3.5 h-3.5" /> Revoked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-xs font-semibold">
                          <Clock className="w-3.5 h-3.5" /> Recommended
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      <p className="font-medium text-[#0B1F3A]">{cert.issuingAuthority || cert.recommendedByAssessor || '—'}</p>
                      <p>{cert.issueDate || 'Pending issuance'}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        {cert.verificationStatus === 'recommended' && (
                          <button
                            type="button"
                            disabled={busyId === cert.workerId}
                            onClick={() => handleIssue(cert.workerId)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                          >
                            Issue
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => downloadCertificatePdf(cert)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-[#0B1F3A] cursor-pointer"
                          title="Download PDF"
                        >
                          <Download className="w-3.5 h-3.5" /> PDF
                        </button>
                        {cert.verificationStatus === 'issued' && (
                          <button
                            type="button"
                            disabled={busyId === cert.certificateNumber}
                            onClick={() => handleRevoke(cert.certificateNumber)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-800 cursor-pointer"
                          >
                            <Ban className="w-3.5 h-3.5" /> Revoke
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
