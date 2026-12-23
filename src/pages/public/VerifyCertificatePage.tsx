import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, QrCode, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { SkillProLogo } from '../../components/common/SkillProLogo';
import { verifyCertificatePublicApi } from '../../lib/skillproApi';
import type { CertificateRecord } from '../../types/rpl';

export function VerifyCertificatePage() {
  const [params, setParams] = useSearchParams();
  const initialCert = params.get('cert') || '';

  const [inputCode, setInputCode] = useState(initialCert);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    checked: boolean;
    valid: boolean;
    certificate?: CertificateRecord;
    message?: string;
  }>({ checked: false, valid: false });

  const runVerification = async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    try {
      const data = await verifyCertificatePublicApi(clean);
      setResult({
        checked: true,
        valid: Boolean(data.valid && data.certificate),
        certificate: data.certificate,
        message: data.message,
      });
    } catch {
      setResult({
        checked: true,
        valid: false,
        message: 'Could not verify this certificate number right now. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCert) {
      setInputCode(initialCert);
      runVerification(initialCert);
    }
  }, [initialCert]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    setParams({ cert: inputCode.trim().toUpperCase() });
    runVerification(inputCode);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="text-center space-y-3">
        <div className="flex justify-center">
          <SkillProLogo size="md" tone="dark" showSubtitle />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1F3A]">
          Verify a Certificate
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
          Enter the certificate ID printed on a SkillPro AI certificate — or scan its QR code — to verify whether it has been officially issued.
        </p>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4"
      >
        <label htmlFor="verify-input" className="block text-sm font-semibold text-[#0B1F3A]">
          Certificate Number
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <QrCode className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="verify-input"
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.toUpperCase())}
              placeholder="e.g. MSDE-SP-2026-0001"
              className="w-full min-h-[48px] pl-10 pr-4 rounded-xl border border-slate-300 font-mono text-sm focus:border-blue-700 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !inputCode.trim()}
            className="inline-flex items-center justify-center gap-2 px-6 min-h-[48px] rounded-xl bg-[#0B1F3A] hover:bg-blue-900 disabled:bg-slate-400 text-white text-sm font-semibold cursor-pointer shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>Verify Now</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Try sample issued certificate:</span>
          <button
            type="button"
            onClick={() => {
              setInputCode('MSDE-SP-2026-0001');
              setParams({ cert: 'MSDE-SP-2026-0001' });
              runVerification('MSDE-SP-2026-0001');
            }}
            className="font-mono font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            MSDE-SP-2026-0001
          </button>
        </div>
      </form>

      {/* Verification Output */}
      {result.checked && (
        result.valid && result.certificate ? (
          <div className="bg-white border-2 border-emerald-500 rounded-3xl overflow-hidden shadow-sm">
            <div className="bg-emerald-700 text-white px-6 py-4 flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 shrink-0" />
              <div>
                <p className="font-display font-bold text-lg">Valid Official Certificate</p>
                <p className="text-xs text-emerald-100">
                  Verified as officially issued in the SkillPro AI registry.
                </p>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-400">Certificate Number</dt>
                  <dd className="font-mono font-bold text-[#0B1F3A]">{result.certificate.certificateNumber}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Issue Date</dt>
                  <dd className="font-semibold text-[#0B1F3A]">{result.certificate.issueDate || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Certificate Holder</dt>
                  <dd className="font-bold text-[#0B1F3A]">{result.certificate.workerName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Profession / Trade</dt>
                  <dd className="font-semibold text-[#0B1F3A]">
                    {result.certificate.occupation}
                    {result.certificate.nsqfLevel ? ` · ${result.certificate.nsqfLevel}` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Issuing Authority</dt>
                  <dd className="font-semibold text-[#0B1F3A]">{result.certificate.issuingAuthority || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Issuing Organisation</dt>
                  <dd className="font-medium text-slate-700">{result.certificate.issuingOrganisation}</dd>
                </div>
              </dl>

              {result.certificate.competencies?.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Verified Competencies
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-700">
                    {result.certificate.competencies.map((c) => (
                      <li key={c} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-3xl p-6 flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-red-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-display font-bold text-red-900">Not Verified as an Issued Certificate</p>
              <p className="text-sm text-red-800">
                {result.message || 'This certificate number was not found, is still pending official issuance, or has been revoked.'}
              </p>
              <p className="text-xs text-red-700/80 pt-1">
                Note: AI-generated assessment reports and pending assessor recommendations cannot be verified as official certificates.
              </p>
            </div>
          </div>
        )
      )}
    </div>
  );
}
