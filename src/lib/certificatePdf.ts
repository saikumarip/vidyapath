import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type { CertificateRecord } from '../types/rpl';

export async function generateCertificateQrDataUrl(certificateNumber: string): Promise<string> {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://skillpro-ai.demo';
  const verifyUrl = `${origin}/verify-certificate?cert=${encodeURIComponent(certificateNumber || '')}`;
  const qrMod = QRCode as unknown as {
    toDataURL?: typeof QRCode.toDataURL;
    default?: { toDataURL?: typeof QRCode.toDataURL };
  };
  const toDataURL = qrMod?.toDataURL || qrMod?.default?.toDataURL;
  if (typeof toDataURL !== 'function') {
    throw new Error('QR generator unavailable');
  }
  return toDataURL(verifyUrl, {
    width: 240,
    margin: 1,
    color: {
      dark: '#0B1F3A',
      light: '#FFFFFF',
    },
  });
}

export async function downloadCertificatePdf(cert: CertificateRecord): Promise<void> {
  const safeNumber = cert.certificateNumber || 'MSDE-SP-2026-DEMO';
  const safeName = cert.workerName || 'SkillPro Candidate';
  const safeTitle = cert.title || 'Practical Skill Recognition Certificate';
  const safeOccupation = cert.occupation || 'Skilled Worker';
  const safeStatus = cert.verificationStatus || 'recommended';
  const safeComps = Array.isArray(cert.competencies) ? cert.competencies.filter(Boolean) : [];

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  // Outer clean background
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageW, pageH, 'F');

  // Top navy accent banner
  doc.setFillColor(11, 31, 58);
  doc.rect(10, 10, pageW - 20, 26, 'F');

  // Elegant double border frame
  doc.setDrawColor(11, 31, 58);
  doc.setLineWidth(1.2);
  doc.rect(10, 10, pageW - 20, pageH - 20);
  doc.setDrawColor(29, 78, 216);
  doc.setLineWidth(0.4);
  doc.rect(14, 14, pageW - 28, pageH - 28);

  // Header brand
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SKILLPRO AI', 22, 23);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(191, 219, 254);
  doc.text('Recognition of Prior Learning (RPL) Certification · MSDE Aligned Framework', 22, 30);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(safeNumber, pageW - 22, 26, { align: 'right' });

  // Certificate Title
  doc.setTextColor(29, 78, 216);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(
    safeStatus === 'issued' ? 'OFFICIAL CERTIFICATE OF SKILL RECOGNITION' : 'PROVISIONAL RECOMMENDATION',
    pageW / 2,
    50,
    { align: 'center' }
  );

  doc.setTextColor(11, 31, 58);
  doc.setFontSize(22);
  doc.text(safeTitle, pageW / 2, 60, { align: 'center', maxWidth: pageW - 50 });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text('This is to certify that', pageW / 2, 72, { align: 'center' });

  // Worker Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(11, 31, 58);
  doc.text(safeName, pageW / 2, 85, { align: 'center' });

  // Underline
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.line(70, 89, pageW - 70, 89);

  // Profession & verified NSQF level
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(51, 65, 85);
  const line = `has demonstrated practical competencies in ${safeOccupation}${
    cert.nsqfLevel ? ` (${cert.nsqfLevel})` : ''
  }${cert.qpCode ? ` · Pack ${cert.qpCode}` : ''}.`;
  doc.text(line, pageW / 2, 99, { align: 'center', maxWidth: pageW - 60 });

  // Recognised competencies box
  doc.setFillColor(245, 249, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(24, 108, pageW - 92, 42, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(11, 31, 58);
  doc.text('Recognised Practical Competencies', 30, 116);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const comps = safeComps.slice(0, 6);
  if (comps.length === 0) {
    doc.text('• Practical occupation skills verified by authorised assessor.', 30, 125);
  } else {
    comps.forEach((c, idx) => {
      const col = idx < 3 ? 0 : 1;
      const row = idx % 3;
      const x = col === 0 ? 30 : 112;
      const y = 125 + row * 8;
      doc.text(`• ${String(c).slice(0, 42)}`, x, y);
    });
  }

  // Real QR Code
  try {
    const qrDataUrl = await generateCertificateQrDataUrl(safeNumber);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(pageW - 60, 108, 36, 42, 2, 2, 'FD');
    doc.addImage(qrDataUrl, 'PNG', pageW - 56, 112, 28, 28);
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text('Scan to Verify', pageW - 42, 145, { align: 'center' });
  } catch {
    // skip QR if canvas unavailable
  }

  // Footer signature blocks
  const footY = 172;
  doc.setDrawColor(148, 163, 184);
  doc.line(24, footY, 92, footY);
  doc.line(110, footY, 185, footY);
  doc.line(205, footY, pageW - 24, footY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(11, 31, 58);
  doc.text(cert.recommendedByAssessor || 'Authorised Assessor', 24, footY + 5);
  doc.text(cert.issuingAuthority || 'Authorised Issuing Officer', 110, footY + 5);
  doc.text(cert.issueDate || 'Pending Issuance', 205, footY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Assessor Recommendation', 24, footY + 10);
  doc.text(cert.issuingOrganisation || 'SkillPro AI Issuing Authority', 110, footY + 10);
  doc.text('Date of Issue · Status: ' + safeStatus.toUpperCase(), 205, footY + 10);

  // Verification footer line
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Verify online at /verify-certificate?cert=${safeNumber} · Issued only after authorised human verification.`,
    pageW / 2,
    pageH - 16,
    { align: 'center' }
  );

  doc.save(`${safeNumber}_${safeName.replace(/\s+/g, '_')}.pdf`);
}
