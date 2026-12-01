import { College, Match, StudentProfile } from '../types';
import { buildGuide, generalChecklist, GuideStep } from './guide';
import { NATIONAL_LINKS, stateAgency, stateName } from '../data/states';

/**
 * The content of the results PDF, built once and drawn by either the web writer (jsPDF) or the
 * phone writer (expo-print). It leaves out income, assets, aid index and background on purpose,
 * because those answers are never stored.
 */
export interface ReportMatch {
  rank: number;
  name: string;
  score: number;
  provider: string;
  type: string;
  amount: string;
  deadline: string;
  url: string;
  sample: boolean;
  why: string;
  steps: GuideStep[];
}

export interface ReportLink { label: string; url?: string; note: string }

export interface Report {
  title: string;
  prepared: string;
  notice: string;
  checklist: string[];
  matches: ReportMatch[];
  nextTitle: string;
  next: ReportLink[];
}

export function buildReport(matches: Match[], profile: StudentProfile, college: College | null, name: string): Report {
  const where = [profile.level === 'graduate' ? 'Graduate student' : 'Undergraduate student', stateName(profile.state)];
  if (profile.collegeName) where.push(profile.collegeName);

  const next: ReportLink[] = [];
  next.push({ label: stateAgency(profile.state), note: `Your state's student aid agency (${stateName(profile.state)}). Search this name when you are online.` });
  if (college?.url) next.push({ label: college.name, url: college.url, note: 'Your college. Look for the financial aid office page' });
  next.push(...NATIONAL_LINKS);

  return {
    title: 'Scholarship Matcher: your results',
    prepared: `Prepared for ${name || 'a student'}  |  ${where.join(', ')}  |  ${new Date().toLocaleDateString()}`,
    notice:
      'Always confirm amounts, deadlines and rules on each official site. Your income and background answers were used only to ' +
      'find these matches on your device and are not included in this file.',
    checklist: generalChecklist(profile),
    matches: matches.map((m, i) => ({
      rank: i + 1,
      name: m.scholarship.name,
      score: m.score,
      provider: m.scholarship.provider,
      type: `${m.scholarship.category} ${m.scholarship.kind}`,
      amount: m.scholarship.amountText,
      deadline: m.scholarship.deadline,
      url: m.scholarship.url,
      sample: m.scholarship.dataStatus === 'sample',
      why: m.reasons.join('; '),
      steps: buildGuide(m.scholarship, profile, college),
    })),
    nextTitle: 'Where to look next (when you are online)',
    next,
  };
}

const esc = (v: unknown) =>
  String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Print-ready HTML for the phone PDF writer. */
export function reportToHtml(r: Report): string {
  const checklist = r.checklist.map((c) => `<li>${esc(c)}</li>`).join('');
  const cards = r.matches
    .map(
      (m) => `<section class="card">
  <h3>${m.rank}. ${esc(m.name)} <span class="score">${m.score}/100</span></h3>
  <p class="meta">${esc(m.provider)} | ${esc(m.type)} | ${esc(m.amount)}</p>
  <p class="meta">Deadline: ${esc(m.deadline)}</p>
  <p class="meta"><a href="${esc(m.url)}">${esc(m.url)}</a></p>
  ${m.sample ? '<p class="warn">Sample entry: details not verified.</p>' : ''}
  <p><em>Why it matched:</em> ${esc(m.why)}.</p>
  <ol>${m.steps.map((s) => `<li><strong>${esc(s.title)}.</strong> ${esc(s.detail)}</li>`).join('')}</ol>
</section>`,
    )
    .join('\n');
  const next = r.next.map((l) => `<li><strong>${esc(l.label)}</strong>${l.url ? `: <a href="${esc(l.url)}">${esc(l.url)}</a>` : ''}<br/><span class="meta">${esc(l.note)}</span></li>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(r.title)}</title>
<style>
@page{margin:36pt}
body{font-family:Georgia,'Times New Roman',serif;color:#17130F;font-size:12px;line-height:1.45}
h1{font-weight:normal;font-size:26px;color:#1F4D3F;margin:0 0 4px}
h2{font-weight:normal;font-size:19px;color:#1F4D3F;border-bottom:1px solid #1F4D3F;padding-bottom:3px;margin-top:22px}
h3{font-weight:normal;font-size:15px;margin:0 0 4px}
.card{border-top:1px solid #1F4D3F;padding:10px 0;margin:10px 0;page-break-inside:avoid}
.score{float:right;font-family:Helvetica,Arial,sans-serif;font-size:12px;background:#E8B965;padding:1px 8px}
.meta{font-family:Helvetica,Arial,sans-serif;color:#5E544B;margin:2px 0}
.warn{color:#B3261E;font-family:Helvetica,Arial,sans-serif}
li{margin:3px 0}a{color:#1F4D3F}
</style></head><body>
<h1>${esc(r.title)}</h1>
<p class="meta">${esc(r.prepared)}</p>
<p>${esc(r.notice)}</p>
<h2>Start here</h2><ol>${checklist}</ol>
<h2>${r.matches.length} matches</h2>
${cards}
<h2>${esc(r.nextTitle)}</h2><ul>${next}</ul>
</body></html>`;
}