import { Breakdown, Match, Scholarship, StudentProfile } from '../types';
import { stateName } from '../data/states';

/**
 * Matching engine. See docs/ALGORITHM.md for the full write-up.
 *
 *   score = 100 × Σ ( weight × fit )      fit ∈ [0, 1]
 *
 * Standard weights:        Academic 40, Finance 25, Demographic 20, Major 10, Interests 5
 * Special-talent weights:  Academic 25, Finance 25, Demographic 15, Major 10, Talent 20, Interests 5
 *
 * Hard filters run first: a scholarship the student cannot qualify for is never scored.
 */

export const WEIGHTS_STANDARD = { academic: 40, finance: 25, demographic: 20, major: 10, interests: 5, talent: 0 };
export const WEIGHTS_TALENT = { academic: 25, finance: 25, demographic: 15, major: 10, interests: 5, talent: 20 };

export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

export function normalizeSchool(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/^the\s+/, '')
    // Scorecard appends campus names, e.g. "Georgia Institute of Technology-Main Campus"
    .replace(/\s*[-–—]\s*[a-z ]*campus$/, '')
    .replace(/[^a-z0-9]+/g, '');
}

export const sameSchool = (a: string, b: string) => normalizeSchool(a) === normalizeSchool(b);

/** Normalised 0–1 test score. Returns null when no usable score. */
export function testFit(profile: StudentProfile): number | null {
  if (profile.testType === 'none' || profile.testScore === null) return null;
  const s = profile.testScore;
  switch (profile.testType) {
    case 'SAT': return clamp((s - 400) / 1200);
    case 'ACT': return clamp((s - 1) / 35);
    case 'GRE': return clamp((s - 260) / 80); // combined verbal + quant, 260–340
  }
}

export function academicFit(s: Scholarship, p: StudentProfile, talentMode: boolean): number {
  const min = s.gpaMin;
  const g = min !== undefined
    ? 0.5 + 0.5 * clamp((p.gpa - min) / Math.max(4 - min, 0.01))
    : clamp(p.gpa / 4);

  let t = testFit(p);
  if (t === null) t = 0.5;
  else {
    const needed =
      p.testType === 'SAT' ? s.satMin : p.testType === 'ACT' ? s.actMin : undefined;
    if (needed !== undefined && p.testScore !== null && p.testScore < needed) t *= 0.5;
  }

  const r = p.classRankPct === null ? 0.5 : clamp(1 - (p.classRankPct - 1) / 99);

  if (talentMode) return 0.65 * g + 0.2 * t + 0.15 * r;
  const x = clamp(p.extracurriculars.length / 3);
  return 0.55 * g + 0.2 * t + 0.1 * r + 0.15 * x;
}

export function financeFit(s: Scholarship, p: StudentProfile): number {
  if (!s.needBased) return 0.5; // merit awards: neutral
  let incomeFit = p.incomeIdx === null ? 0.5 : 1 - p.incomeIdx / 5;
  if (p.assetsIdx !== null) incomeFit = Math.max(0, incomeFit - 0.1 * p.assetsIdx);
  if (p.sai !== null) {
    const saiFit = 1 - clamp(Math.max(p.sai, 0) / 30000);
    return clamp(0.5 * incomeFit + 0.5 * saiFit);
  }
  return clamp(incomeFit);
}

export function ethnicityMet(s: Scholarship, p: StudentProfile): boolean {
  if (!s.ethnicities) return true;
  return !!p.ethnicity && s.ethnicities.includes(p.ethnicity);
}

/** Returns null if the student fails a required criterion, else the fit and the criteria met. */
export function demographicFit(s: Scholarship, p: StudentProfile): { fit: number; met: string[] } | null {
  const met: string[] = [];
  if (s.states) {
    if (!s.states.includes(p.state)) return null;
    met.push(`lives in ${stateName(p.state)}`);
  }
  if (s.ethnicities) {
    if (!ethnicityMet(s, p)) return null;
    met.push('background matches the program');
  }
  if (s.requiresFirstGen) { if (!p.firstGen) return null; met.push('first-generation student'); }
  if (s.requiresDisability) { if (!p.disability) return null; met.push('student with a disability'); }
  if (s.requiresMilitary) { if (!p.militaryFamily) return null; met.push('military or veteran family'); }
  if (s.requiresFoster) { if (!p.fosterCare) return null; met.push('foster care experience'); }
  return { fit: met.length === 0 ? 0.5 : 1, met };
}

export function majorFit(s: Scholarship, p: StudentProfile): number | null {
  if (!s.majors) return 0.5;
  if (!p.majorGroup || p.majorGroup === 'Undecided') return 0.3;
  return s.majors.includes(p.majorGroup) ? 1 : null;
}

export function interestFit(s: Scholarship, p: StudentProfile): number {
  if (!s.interests) return 0.5;
  const overlap = s.interests.filter((i) => p.interests.includes(i)).length;
  return clamp(overlap / Math.min(s.interests.length, 2));
}

export function talentFit(s: Scholarship, p: StudentProfile): number | null {
  if (!s.talents) return 0.5;
  const overlap = s.talents.filter((t) => p.talents.includes(t)).length;
  return p.hasSpecialTalent && overlap > 0 ? 1 : null;
}

/** Hard eligibility checks that do not need scoring. */
export function isEligible(s: Scholarship, p: StudentProfile, includeSamples: boolean): boolean {
  if (s.dataStatus === 'sample' && !includeSamples) return false;
  if (!s.levels.includes(p.level)) return false;
  if (s.gpaMin !== undefined && p.gpa < s.gpaMin) return false;
  if (s.institution) {
    if (p.collegeName) { if (!sameSchool(s.institution, p.collegeName)) return false; }
    // no college picked yet: allow in-state school awards
  }
  if (s.incomeMaxIdx !== undefined && p.incomeIdx !== null && p.incomeIdx > s.incomeMaxIdx) return false;
  return true;
}

export function scoreScholarship(s: Scholarship, p: StudentProfile, includeSamples = false): Match | null {
  if (!isEligible(s, p, includeSamples)) return null;

  const talentMode = p.hasSpecialTalent;
  const W = talentMode ? WEIGHTS_TALENT : WEIGHTS_STANDARD;

  const demo = demographicFit(s, p);
  if (!demo) return null;
  const maj = majorFit(s, p);
  if (maj === null) return null;
  const tal = talentFit(s, p);
  if (tal === null) return null;

  const fits = {
    academic: academicFit(s, p, talentMode),
    finance: financeFit(s, p),
    demographic: demo.fit,
    major: maj,
    interests: interestFit(s, p),
    talent: talentMode ? tal : 0,
  };

  const pts = (k: keyof typeof fits) => Math.round(fits[k] * W[k] * 10) / 10;
  const breakdown: Breakdown = {
    academic: { score: pts('academic'), max: W.academic },
    finance: { score: pts('finance'), max: W.finance },
    demographic: { score: pts('demographic'), max: W.demographic },
    major: { score: pts('major'), max: W.major },
    interests: { score: pts('interests'), max: W.interests },
    talent: { score: pts('talent'), max: W.talent },
  };

  const keys = Object.keys(fits) as (keyof typeof fits)[];
  const total = keys.reduce((sum, k) => sum + fits[k] * W[k], 0);
  const score = Math.round(clamp(total / 100) * 100);

  const reasons: string[] = [];
  if (s.gpaMin !== undefined) reasons.push(`Your ${p.gpa.toFixed(2)} GPA meets the ${s.gpaMin.toFixed(2)} minimum`);
  if (s.needBased) reasons.push('Need-based: your finances fit this award');
  if (demo.met.length) reasons.push(`You match: ${demo.met.join(', ')}`);
  if (s.majors && maj === 1) reasons.push(`Open to your field: ${p.majorGroup}`);
  if (s.interests && fits.interests > 0) reasons.push('Your interests line up with this award');
  if (talentMode && s.talents) reasons.push('Your special talent is a fit');
  if (!reasons.length) reasons.push('Open to students at your level, no special requirements');

  return { scholarship: s, score, breakdown, reasons };
}

export function matchAll(
  all: Scholarship[],
  p: StudentProfile,
  opts: { includeSamples?: boolean } = {},
): Match[] {
  const out: Match[] = [];
  for (const s of all) {
    const m = scoreScholarship(s, p, !!opts.includeSamples);
    if (m) out.push(m);
  }
  out.sort((a, b) => b.score - a.score || (b.scholarship.amount ?? 0) - (a.scholarship.amount ?? 0));
  return out;
}