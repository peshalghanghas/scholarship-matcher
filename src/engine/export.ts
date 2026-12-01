import { Platform, Share } from 'react-native';
import { College, Match, StudentProfile } from '../types';
import { buildReport } from './report';
import { savePdf } from './pdf';
import { stateName } from '../data/states';

const csvCell = (v: unknown) => {
  let s = String(v ?? '');
  // Neutralise spreadsheet formulas
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

/**
 * The export lists the matches and application steps. It deliberately leaves out the student's
 * income, assets, aid index and background, because those are never stored.
 */
export function resultsToCsv(matches: Match[]): string {
  const head = ['Rank', 'Match score', 'Name', 'Provider', 'Type', 'Level', 'Amount', 'Deadline', 'Need-based', 'Data status', 'Official link'];
  const rows = matches.map((m, i) => [
    i + 1, m.score, m.scholarship.name, m.scholarship.provider, `${m.scholarship.category} ${m.scholarship.kind}`,
    m.scholarship.levels.join(' / '), m.scholarship.amountText, m.scholarship.deadline,
    m.scholarship.needBased ? 'Yes' : 'No', m.scholarship.dataStatus === 'sample' ? 'Sample (unverified)' : 'Program (verify details)',
    m.scholarship.url,
  ]);
  return [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
}

export function resultsToText(matches: Match[], profile: StudentProfile, limit = 25): string {
  const lines = matches.slice(0, limit).map(
    (m, i) => `${i + 1}. ${m.scholarship.name} (${m.score}/100)\n   ${m.scholarship.amountText} · Deadline: ${m.scholarship.deadline}\n   ${m.scholarship.url}`,
  );
  return `Scholarship Matcher: ${matches.length} matches for a ${profile.level} student in ${stateName(profile.state)}\n\n${lines.join('\n')}`;
}

function webDownload(filename: string, mime: string, content: string) {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function downloadCsv(matches: Match[], profile: StudentProfile): Promise<void> {
  if (Platform.OS === 'web') webDownload('scholarship-matches.csv', 'text/csv', resultsToCsv(matches));
  else await Share.share({ title: 'Scholarship matches', message: resultsToText(matches, profile) });
}

/** Saves the results as a real PDF file (or opens the phone's share sheet with one). Works offline. */
export async function downloadPdf(
  matches: Match[],
  profile: StudentProfile,
  college: College | null,
  name: string,
): Promise<void> {
  await savePdf(buildReport(matches, profile, college, name), 'scholarship-matches.pdf');
}