import type { PaperItem } from '../types/portal';

function toPdfSafeAscii(input: string): string {
  return input
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00B7/g, ' | ')
    .replace(/\u00D7/g, 'x')
    .replace(/\u00F7/g, '/')
    .replace(/\u00B0/g, ' deg')
    .replace(/\u00B2/g, '^2')
    .replace(/\u00B3/g, '^3')
    .replace(/\u2074/g, '^4')
    .replace(/\u2075/g, '^5')
    .replace(/\u2076/g, '^6')
    .replace(/\u207B/g, '-')
    .replace(/\u207A/g, '+')
    .replace(/\u2080/g, '0')
    .replace(/\u2081/g, '1')
    .replace(/\u2082/g, '2')
    .replace(/\u2083/g, '3')
    .replace(/\u2084/g, '4')
    .replace(/\u2085/g, '5')
    .replace(/\u2086/g, '6')
    .replace(/\u221A/g, 'sqrt')
    .replace(/\u221B/g, 'cbrt')
    .replace(/\u03C0/g, 'pi')
    .replace(/\u03B8/g, 'theta')
    .replace(/\u03B1/g, 'alpha')
    .replace(/\u03B2/g, 'beta')
    .replace(/\u03B3/g, 'gamma')
    .replace(/\u0394/g, 'Delta')
    .replace(/\u03A9/g, 'Ohm')
    .replace(/\u03BC/g, 'u')
    .replace(/\u03B7/g, 'eta')
    .replace(/\u03C1/g, 'rho')
    .replace(/\u03C9/g, 'omega')
    .replace(/\u21D2/g, '=>')
    .replace(/\u2248/g, '~=')
    .replace(/\u2264/g, '<=')
    .replace(/\u2265/g, '>=')
    .replace(/\u2260/g, '!=')
    .replace(/\u2229/g, 'n')
    .replace(/\u222A/g, 'U')
    .replace(/\u2225/g, '||')
    .replace(/\u22A5/g, '_|_')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfLiteral(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars = 84): string[] {
  const safe = toPdfSafeAscii(text);
  if (!safe) return [''];
  const words = safe.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

interface PdfLine {
  text: string;
  bold?: boolean;
  size?: number;
  spaceAfter?: number;
}

export function buildStructuredPaperPdfBytes(paper: PaperItem): Uint8Array {
  const docLines: PdfLine[] = [
    { text: 'VIDYAPATH / STUDENTPATH — QUESTION PAPER ARCHIVE', bold: true, size: 13, spaceAfter: 4 },
    { text: paper.title, bold: true, size: 12, spaceAfter: 8 },
    {
      text: `State: ${paper.stateName || 'Andhra Pradesh'}   |   Class / Course: ${paper.level}   |   Year: ${paper.year}`,
      size: 10,
      spaceAfter: 2,
    },
    {
      text: `Exam Type: ${paper.examType || 'Board / Entrance Examination'}   |   Stream: ${paper.streamOrBranch || 'General'}`,
      size: 10,
      spaceAfter: 2,
    },
    {
      text: `Subject: ${paper.subjectFocus}   |   Medium: ${paper.medium || 'English'}`,
      size: 10,
      spaceAfter: 2,
    },
    {
      text: `Duration: ${paper.duration}   |   Official Question Count: ${paper.totalQuestions}   |   Set: ${paper.shiftOrSet}`,
      size: 10,
      spaceAfter: 10,
    },
    { text: '------------------------------------------------------------------------------------', size: 9, spaceAfter: 8 },
  ];

  if (paper.statusNote) {
    docLines.push({ text: `Archive Note: ${paper.statusNote}`, bold: true, size: 10, spaceAfter: 8 });
  }

  if (paper.blueprintTopics && paper.blueprintTopics.length > 0) {
    docLines.push({ text: 'SUBJECT COVERAGE & CHAPTER BLUEPRINT', bold: true, size: 11, spaceAfter: 4 });
    paper.blueprintTopics.forEach((topic, idx) => {
      wrapText(`${idx + 1}. ${topic}`, 84).forEach((ln) => {
        docLines.push({ text: ln, size: 9.5, spaceAfter: 2 });
      });
    });
    docLines.push({ text: '', size: 8, spaceAfter: 6 });
  }

  if (paper.sampleQuestions.length > 0) {
    docLines.push({
      text: `VERIFIED QUESTIONS & ANSWER KEY (${paper.sampleQuestions.length} QUESTIONS)`,
      bold: true,
      size: 11,
      spaceAfter: 6,
    });

    paper.sampleQuestions.forEach((q) => {
      wrapText(`Q${q.qNumber}. [${q.subject}] ${q.question}`, 84).forEach((ln, i) => {
        docLines.push({ text: ln, bold: i === 0, size: 10, spaceAfter: 2 });
      });
      q.options.forEach((opt, optIdx) => {
        const label = String.fromCharCode(65 + optIdx);
        wrapText(`   ${label}) ${opt}`, 82).forEach((ln) => {
          docLines.push({ text: ln, size: 9.5, spaceAfter: 1.5 });
        });
      });
      wrapText(`   Answer Key: ${q.answer}`, 82).forEach((ln) => {
        docLines.push({ text: ln, bold: true, size: 9.5, spaceAfter: 1.5 });
      });
      if (q.explanation) {
        wrapText(`   Solution: ${q.explanation}`, 82).forEach((ln) => {
          docLines.push({ text: ln, size: 9, spaceAfter: 2 });
        });
      }
      docLines.push({ text: '', size: 6, spaceAfter: 4 });
    });
  } else {
    docLines.push({
      text: 'NOTE ON OFFICIAL BOARD PDF STORAGE',
      bold: true,
      size: 11,
      spaceAfter: 4,
    });
    wrapText(
      'This entry represents the structured board subject record stored inside VidyaPath. Administrators can upload the scanned board paper PDF directly via the Admin Dashboard so it is served from our own Cloud SQL storage.',
      84
    ).forEach((ln) => docLines.push({ text: ln, size: 9.5, spaceAfter: 2 }));
  }

  // Paginate onto Letter/A4 (612 x 792 pt)
  const pageHeight = 792;
  const topY = 746;
  const bottomY = 50;
  const pages: string[][] = [[]];
  let currentY = topY;

  for (const line of docLines) {
    const fontSize = line.size ?? 10;
    const lineHeight = fontSize * 1.35 + (line.spaceAfter ?? 2);
    if (currentY - lineHeight < bottomY) {
      pages.push([]);
      currentY = topY;
    }
    const pageIdx = pages.length - 1;
    const fontName = line.bold ? '/F2' : '/F1';
    const safe = escapePdfLiteral(toPdfSafeAscii(line.text));
    pages[pageIdx].push(`BT ${fontName} ${fontSize} Tf 48 ${currentY.toFixed(1)} Td (${safe}) Tj ET`);
    currentY -= lineHeight;
  }

  // Build PDF Objects:
  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold,
  // For each page i: (5 + 2*i) = Page object, (6 + 2*i) = Content stream
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let offset = 0;
  const offsets: number[] = [0]; // 1-indexed

  const pushStr = (s: string) => {
    const bytes = encoder.encode(s);
    chunks.push(bytes);
    offset += bytes.length;
  };

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  const pageObjIds: number[] = [];
  for (let i = 0; i < pages.length; i++) {
    pageObjIds.push(5 + i * 2);
  }

  const writeObj = (id: number, body: string) => {
    offsets[id] = offset;
    pushStr(`${id} 0 obj\n${body}\nendobj\n`);
  };

  writeObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  writeObj(
    2,
    `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`
  );
  writeObj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  writeObj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  pages.forEach((cmds, idx) => {
    const pageId = 5 + idx * 2;
    const contentId = 6 + idx * 2;
    const footer = `BT /F1 8 Tf 48 28 Td (VidyaPath Self-Hosted Paper Archive - Page ${idx + 1} of ${pages.length}) Tj ET`;
    const stream = [...cmds, footer].join('\n');
    const streamLen = encoder.encode(stream).length;

    writeObj(
      pageId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    writeObj(contentId, `<< /Length ${streamLen} >>\nstream\n${stream}\nendstream`);
  });

  const xrefOffset = offset;
  const totalObjects = 5 + pages.length * 2;
  pushStr(`xref\n0 ${totalObjects}\n`);
  pushStr('0000000000 65535 f \n');
  for (let id = 1; id < totalObjects; id++) {
    const off = String(offsets[id]).padStart(10, '0');
    pushStr(`${off} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${totalObjects} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const merged = new Uint8Array(offset);
  let pos = 0;
  for (const c of chunks) {
    merged.set(c, pos);
    pos += c.length;
  }
  return merged;
}

export function createPaperPdfBlobUrl(paper: PaperItem): string {
  const bytes = buildStructuredPaperPdfBytes(paper);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: 'application/pdf' });
  return URL.createObjectURL(blob);
}
