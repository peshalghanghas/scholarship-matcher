// Web: draw the PDF directly in the browser with jsPDF and save it as a real .pdf file.
// The library is part of the app bundle, so this works with no internet connection.
import { jsPDF } from 'jspdf';
import { Report } from './report';

const FOREST: [number, number, number] = [31, 77, 63];
const INK: [number, number, number] = [23, 19, 15];
const SOFT: [number, number, number] = [94, 84, 75];
const RED: [number, number, number] = [179, 38, 30];

const MARGIN = 54;

/** The standard PDF fonts only cover Latin-1, so swap a few typographic characters. */
const clean = (v: string) =>
  v
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/[^\u0009\u000A -ÿ]/g, '');

export async function savePdf(report: Report, filename: string): Promise<void> {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const textW = W - MARGIN * 2;
  let y = MARGIN;

  const ensure = (h: number) => {
    if (y + h > H - MARGIN) {
      doc.addPage();
      y = MARGIN;
    }
  };

  const write = (
    text: string,
    o: { size?: number; font?: 'times' | 'helvetica'; style?: 'normal' | 'bold' | 'italic'; color?: [number, number, number]; indent?: number; after?: number; link?: string } = {},
  ) => {
    const size = o.size ?? 10.5;
    const indent = o.indent ?? 0;
    doc.setFont(o.font ?? 'helvetica', o.style ?? 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...(o.color ?? INK));
    const lines: string[] = doc.splitTextToSize(clean(text), textW - indent);
    const lh = size * 1.35;
    for (const line of lines) {
      ensure(lh);
      if (o.link) doc.textWithLink(line, MARGIN + indent, y + size, { url: o.link });
      else doc.text(line, MARGIN + indent, y + size);
      y += lh;
    }
    y += o.after ?? 4;
  };

  const heading = (text: string) => {
    ensure(46);
    y += 10;
    write(text, { font: 'times', size: 17, color: FOREST, after: 2 });
    doc.setDrawColor(...FOREST);
    doc.setLineWidth(0.8);
    doc.line(MARGIN, y, W - MARGIN, y);
    y += 8;
  };

  // Title block
  write(report.title, { font: 'times', size: 26, color: FOREST, after: 2 });
  write(report.prepared, { size: 9.5, color: SOFT, after: 6 });
  write(report.notice, { size: 10, after: 6 });

  // Start here
  heading('Start here');
  report.checklist.forEach((c, i) => write(`${i + 1}.  ${c}`, { indent: 14, after: 3 }));

  // Matches
  heading(`${report.matches.length} matches`);
  for (const m of report.matches) {
    ensure(96);
    doc.setDrawColor(...FOREST);
    doc.setLineWidth(0.5);
    doc.line(MARGIN, y, W - MARGIN, y);
    y += 8;

    // Name and score on one line
    const scoreText = `${m.score}/100`;
    doc.setFont('times', 'normal');
    doc.setFontSize(14);
    doc.setTextColor(...INK);
    const nameLines: string[] = doc.splitTextToSize(clean(`${m.rank}. ${m.name}`), textW - 70);
    const top = y;
    for (const line of nameLines) {
      doc.text(line, MARGIN, y + 14);
      y += 18;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...FOREST);
    doc.text(scoreText, W - MARGIN, top + 14, { align: 'right' });
    y += 1;

    write(`${m.provider}  |  ${m.type}  |  ${m.amount}`, { size: 9.5, color: SOFT, after: 1 });
    write(`Deadline: ${m.deadline}`, { size: 9.5, color: SOFT, after: 1 });
    write(m.url, { size: 9.5, color: FOREST, link: m.url, after: 2 });
    if (m.sample) write('Sample entry: details not verified.', { size: 9.5, color: RED, after: 2 });
    write(`Why it matched: ${m.why}.`, { size: 10, style: 'italic', after: 4 });
    m.steps.forEach((s, i) => write(`${i + 1}.  ${s.title}. ${s.detail}`, { size: 9.5, indent: 14, after: 2 }));
    y += 6;
  }

  // Where to look next
  heading(report.nextTitle);
  for (const l of report.next) {
    ensure(48);
    write(l.label, { style: 'bold', after: 0 });
    if (l.url) write(l.url, { size: 9.5, color: FOREST, link: l.url, after: 0 });
    write(l.note, { size: 9, color: SOFT, after: 6 });
  }

  // Page numbers
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...SOFT);
    doc.text(`Scholarship Matcher  |  page ${p} of ${pages}`, W / 2, H - 28, { align: 'center' });
  }

  doc.save(filename);
}