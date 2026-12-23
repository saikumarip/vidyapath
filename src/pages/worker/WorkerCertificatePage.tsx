import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useSkillPro } from '../../context/SkillProContext';
import { SkillProLogo } from '../../components/common/SkillProLogo';
import { fetchCertificatesApi } from '../../lib/skillproApi';
import { downloadCertificatePdf, generateCertificateQrDataUrl } from '../../lib/certificatePdf';
import type { CertificateRecord } from '../../types/rpl';

const DEMO_CERTIFICATE_SAMPLE: CertificateRecord = {
  certificateNumber: 'MSDE-SP-2026-0001',
  workerId: 'RPL-CK-006',
  workerName: 'Anitha Reddy',
  occupation: 'Cook',
  category: 'non_technical',
  title: 'Cook Practical Skill Recognition Certificate',
  competencies: [
    'Food Preparation & Cooking Skills',
    'Food Hygiene & Safe Storage',
    'Gas, Knife & Fire Safety',
  ],
  nsqfLevel: 'NSQF Level 3',
  qpCode: 'THC/Q3006',
  issuingOrganisation: 'SkillPro AI · MSDE Authorised Issuing Authority (Sample)',
  issuingAuthority: 'Director, RPL Certification Cell',
  recommendedByAssessor: 'Dr. Kavita Rao',
  issueDate: '2026-01-15',
  verificationStatus: 'issued',
  remarks: 'Sample demo RPL certificate issued after human assessor review.',
};

function statusBadge(status: CertificateRecord['verificationStatus']) {
  if (status === 'issued') {
    return {
      label: 'Officially Issued',
      cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: CheckCircle2,
    };
  }
  if (status === 'revoked') {
    return {
      label: 'Revoked',
      cls: 'bg-red-50 text-red-800 border-red-200',
      icon: ShieldAlert,
    };
  }
  return {
    label: 'Recommended (Pending Issuance)',
    cls: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: Clock,
  };
}

export function WorkerCertificatePage() {
  const { activeWorker, workers, setActiveWorkerId, showToast } = useSkillPro();

  const [certs, setCerts] = useState<CertificateRecord[]>([]);
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [usingDemoFallback, setUsingDemoFallback] = useState(false);

  const loadCertificates = () => {
    setLoading(true);
    setError(null);
    setUsingDemoFallback(false);
    fetchCertificatesApi()
      .then((all) => {
        const list = Array.isArray(all) ? all : [];
        const withFallback = list.length > 0 ? list : [DEMO_CERTIFICATE_SAMPLE];
        setCerts(withFallback);
        const forActive = withFallback.find((c) => c.workerId === activeWorker?.id);
        const firstIssued = withFallback.find((c) => c.verificationStatus === 'issued');
        setSelectedCert(forActive || firstIssued || DEMO_CERTIFICATE_SAMPLE);
      })
      .catch(() => {
        // Gracefully show the sample demo certificate when running offline or without PostgreSQL
        setCerts([DEMO_CERTIFICATE_SAMPLE]);
        setSelectedCert(DEMO_CERTIFICATE_SAMPLE);
        setUsingDemoFallback(true);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setUsingDemoFallback(false);
    fetchCertificatesApi()
      .then((all) => {
        if (!active) return;
        const list = Array.isArray(all) ? all : [];
        const withFallback = list.length > 0 ? list : [DEMO_CERTIFICATE_SAMPLE];
        setCerts(withFallback);
        const forActive = withFallback.find((c) => c.workerId === activeWorker?.id);
        const firstIssued = withFallback.find((c) => c.verificationStatus === 'issued');
        setSelectedCert(forActive || firstIssued || DEMO_CERTIFICATE_SAMPLE);
      })
      .catch(() => {
        if (!active) return;
        setCerts([DEMO_CERTIFICATE_SAMPLE]);
        setSelectedCert(DEMO_CERTIFICATE_SAMPLE);
        setUsingDemoFallback(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (certs.length === 0 || !activeWorker?.id) return;
    const forActive = certs.find((c) => c.workerId === activeWorker.id);
    if (forActive) {
      setSelectedCert(forActive);
    }
  }, [activeWorker?.id, certs]);

  useEffect(() => {
    let cancelled = false;
    if (!selectedCert) {
      setQrDataUrl('');
      return;
    }
    generateCertificateQrDataUrl(selectedCert.certificateNumber)
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCert?.certificateNumber]);

  const myCerts = certs.filter((c) => c.workerId === activeWorker.id);
  const issuedOtherCerts = certs.filter((c) => c.workerId !== activeWorker.id);

  const handleDownload = async (cert: CertificateRecord) => {
    setDownloading(true);
    try {
      await downloadCertificatePdf(cert);
      showToast('Certificate PDF downloaded.');
    } catch {
      showToast('Could not generate PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">My Certificates</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Official certificates are separate from AI assessment reports and issued only after authorised verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Switch worker profile"
            value={activeWorker?.id || ''}
            onChange={(e) => setActiveWorkerId(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl border border-slate-300 bg-white text-sm font-medium text-[#0B1F3A]"
          >
            {(Array.isArray(workers) ? workers : []).map((w) => (
              <option key={w.id} value={w.id}>
                {w.candidateName} ({w.occupation})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={loadCertificates}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-[#0B1F3A] text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            aria-label="Refresh certificates"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <Link
            to="/verify-certificate"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-800 text-xs font-semibold hover:bg-blue-100"
          >
            <QrCode className="w-4 h-4" /> Verify a Certificate
          </Link>
        </div>
      </div>

      {/* Separation notice */}
      <div className="bg-[#F5F9FF] border border-blue-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-slate-700">
            AI analysis reports are <span className="font-semibold">assistive summaries only</span> and do not automatically become certificates. Certificates appear as <span className="font-semibold">Officially Issued</span> only once approved and signed by authorised issuing personnel.
          </p>
        </div>
        <Link
          to="/worker/report"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0"
        >
          <FileText className="w-4 h-4" /> Open Assessment Report
        </Link>
      </div>

      {usingDemoFallback && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-xs sm:text-sm text-amber-900">
          Showing the <span className="font-semibold">Demo Sample Certificate (MSDE-SP-2026-0001)</span> because the live certificate database is not connected right now. You can still preview it and download the PDF.
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 flex items-center justify-center gap-2 text-slate-500 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-blue-700" /> Loading certificates…
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-sm text-red-700">{error}</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* A. MY CERTIFICATES LIST */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="font-display text-base font-bold text-[#0B1F3A]">
              Certificates for {activeWorker.candidateName}
            </h3>

            {myCerts.length === 0 ? (
              <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-6 text-center space-y-3">
                <Award className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="font-semibold text-sm text-[#0B1F3A]">No official certificate issued yet</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Complete your skill assessment and wait for an authorised assessor to recommend certification, followed by official issuing approval.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Link
                    to="/worker/assessment"
                    className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
                  >
                    Continue Assessment
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedCert(certs.find((c) => c.verificationStatus === 'issued') || DEMO_CERTIFICATE_SAMPLE)}
                    className="inline-flex items-center justify-center px-4 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-800 text-xs font-semibold hover:bg-blue-100 cursor-pointer"
                  >
                    View Demo Certificate
                  </button>
                </div>
              </div>
            ) : (
              myCerts.map((cert) => {
                const badge = statusBadge(cert.verificationStatus);
                const BadgeIcon = badge.icon;
                const isSelected = selectedCert?.certificateNumber === cert.certificateNumber;
                return (
                  <button
                    key={cert.certificateNumber}
                    type="button"
                    onClick={() => setSelectedCert(cert)}
                    className={`w-full text-left bg-white rounded-2xl p-5 border transition-all cursor-pointer space-y-3 ${
                      isSelected ? 'border-blue-600 ring-2 ring-blue-100' : 'border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-display font-bold text-sm text-[#0B1F3A]">{cert.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{cert.occupation}</p>
                      </div>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold shrink-0 ${badge.cls}`}>
                        <BadgeIcon className="w-3 h-3" /> {badge.label}
                      </span>
                    </div>

                    <dl className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                      <div>
                        <dt className="text-slate-400">Holder</dt>
                        <dd className="font-semibold text-[#0B1F3A] truncate">{cert.workerName}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Certificate No.</dt>
                        <dd className="font-mono font-semibold text-[#0B1F3A] truncate">{cert.certificateNumber}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Issuing Authority</dt>
                        <dd className="font-medium text-slate-700 truncate">{cert.issuingAuthority || 'Pending'}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Issue Date</dt>
                        <dd className="font-medium text-slate-700">{cert.issueDate || 'Pending'}</dd>
                      </div>
                    </dl>
                  </button>
                );
              })
            )}

            {issuedOtherCerts.length > 0 && (
              <div className="pt-3 space-y-2.5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Registry & Demo Certificates
                </p>
                {issuedOtherCerts.map((cert) => {
                  const badge = statusBadge(cert.verificationStatus);
                  return (
                    <button
                      key={cert.certificateNumber}
                      type="button"
                      onClick={() => setSelectedCert(cert)}
                      className={`w-full text-left bg-slate-50 hover:bg-white border rounded-xl p-3.5 transition-colors cursor-pointer ${
                        selectedCert?.certificateNumber === cert.certificateNumber
                          ? 'border-blue-500 bg-white'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#0B1F3A] truncate">
                            {cert.workerName} — {cert.occupation}
                          </p>
                          <p className="text-[11px] font-mono text-slate-500">{cert.certificateNumber}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold shrink-0 ${badge.cls}`}>
                          {cert.verificationStatus}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* B. CERTIFICATE DETAILS + C. DOWNLOAD PDF */}
          <div className="lg:col-span-7">
            {!selectedCert ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-3">
                <Award className="w-12 h-12 text-blue-200 mx-auto" />
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">Select a Certificate to Preview</h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Choose any issued or recommended certificate card on the left to inspect its full verified details, QR code, and PDF download.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Action Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3">
                  <span className="text-xs font-semibold text-slate-600">
                    Certificate Preview · <span className="font-mono text-[#0B1F3A]">{selectedCert.certificateNumber}</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedCert.verificationStatus === 'issued' && (
                      <Link
                        to={`/verify-certificate?cert=${encodeURIComponent(selectedCert.certificateNumber)}`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Public Verify
                      </Link>
                    )}
                    <button
                      type="button"
                      disabled={downloading}
                      onClick={() => handleDownload(selectedCert)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1F3A] hover:bg-blue-900 disabled:bg-slate-400 text-white text-xs font-semibold cursor-pointer"
                    >
                      {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                      <span>Download PDF</span>
                    </button>
                  </div>
                </div>

                {/* Official Framed Certificate Card */}
                <div className="bg-white border-2 border-[#0B1F3A] rounded-3xl overflow-hidden shadow-md">
                  {/* Navy Banner */}
                  <div className="bg-[#0B1F3A] text-white px-6 py-5 flex flex-wrap items-center justify-between gap-4">
                    <SkillProLogo size="md" tone="light" showSubtitle />
                    <div className="text-right">
                      <p className="text-[11px] uppercase tracking-wider text-blue-200">Certificate ID</p>
                      <p className="font-mono text-sm font-bold">{selectedCert.certificateNumber}</p>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6 sm:p-8 space-y-6 border-4 border-blue-50">
                    <div className="text-center space-y-2">
                      <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                        {selectedCert.verificationStatus === 'issued'
                          ? 'Official Certificate of Skill Recognition'
                          : selectedCert.verificationStatus === 'revoked'
                            ? 'Certificate Revoked'
                            : 'Assessor Recommendation · Not Yet Officially Issued'}
                      </p>
                      <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0B1F3A]">
                        {selectedCert.title}
                      </h3>
                      <p className="text-xs text-slate-500 pt-2">This is to certify that</p>
                      <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] border-b border-slate-200 pb-2 max-w-md mx-auto">
                        {selectedCert.workerName}
                      </p>
                      <p className="text-sm text-slate-600 pt-1">
                        has been assessed in <span className="font-semibold text-[#0B1F3A]">{selectedCert.occupation}</span>
                        {selectedCert.verificationStatus === 'issued' && selectedCert.nsqfLevel ? (
                          <> · Verified <span className="font-semibold text-blue-700">{selectedCert.nsqfLevel}</span></>
                        ) : null}
                      </p>
                    </div>

                    {/* Competencies + Real Verification QR */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-[#F5F9FF] border border-blue-100 rounded-2xl p-5">
                      <div className="sm:col-span-8 space-y-2">
                        <p className="text-xs font-bold text-[#0B1F3A] uppercase tracking-wide">
                          Recognised Competencies
                        </p>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                          {(selectedCert.competencies || []).length > 0 ? (
                            selectedCert.competencies.map((comp) => (
                              <li key={comp} className="flex items-start gap-2">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{comp}</span>
                              </li>
                            ))
                          ) : (
                            <li className="text-slate-500">Competencies documented in assessor review record.</li>
                          )}
                        </ul>
                      </div>

                      <div className="sm:col-span-4 flex flex-col items-center justify-center bg-white border border-slate-200 rounded-xl p-3 space-y-1.5">
                        {qrDataUrl ? (
                          <img src={qrDataUrl} alt={`Verification QR for ${selectedCert.certificateNumber}`} className="w-24 h-24" />
                        ) : (
                          <div className="w-24 h-24 flex items-center justify-center text-slate-300">
                            <QrCode className="w-10 h-10" />
                          </div>
                        )}
                        <p className="text-[10px] font-semibold text-slate-500 text-center">
                          {selectedCert.verificationStatus === 'issued' ? 'Scan to Verify Online' : 'Pending Official Issue'}
                        </p>
                      </div>
                    </div>

                    {/* Signatories & Meta */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-200 text-xs">
                      <div>
                        <p className="text-slate-400">Authorised Assessor</p>
                        <p className="font-bold text-[#0B1F3A] mt-0.5">
                          {selectedCert.recommendedByAssessor || 'Pending review'}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Issuing Authority</p>
                        <p className="font-bold text-[#0B1F3A] mt-0.5">
                          {selectedCert.issuingAuthority || 'Awaiting issuing officer'}
                        </p>
                        <p className="text-[11px] text-slate-500">{selectedCert.issuingOrganisation}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Issue Date & Status</p>
                        <p className="font-bold text-[#0B1F3A] mt-0.5">
                          {selectedCert.issueDate || 'Not yet issued'}
                        </p>
                        <p className="text-[11px] font-semibold uppercase text-blue-700">
                          {selectedCert.verificationStatus}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
