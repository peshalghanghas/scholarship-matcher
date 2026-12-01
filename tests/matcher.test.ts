import assert from 'node:assert/strict';
import { ALL_SCHOLARSHIPS, REAL_PROGRAMS } from '../src/data/scholarships';
import { matchAll, scoreScholarship, WEIGHTS_STANDARD, WEIGHTS_TALENT, sameSchool } from '../src/engine/matcher';
import { buildGuide } from '../src/engine/guide';
import { StudentProfile } from '../src/types';
import { buildReport, reportToHtml } from '../src/engine/report';
import { NATIONAL_LINKS, STATES } from '../src/data/states';
import colleges from '../src/data/colleges.json';

const base: StudentProfile = {
  level: 'undergraduate', state: 'AL', collegeName: 'Example State University', gpa: 3.5,
  testType: 'none', testScore: null, classRankPct: null, extracurriculars: [],
  incomeIdx: 1, assetsIdx: 0, sai: null, ethnicity: null, firstGen: false, disability: false,
  militaryFamily: false, fosterCare: false, majorGroup: null, interests: [], hasSpecialTalent: false, talents: [],
};

// The public copy ships fictional example programs. These tests check the engine's behaviour on them.
const NEED = 'example-fed-need-grant';
const GRAD_LOAN = 'example-fed-grad-loan';
const AL_GRANT = 'example-state-al-grant';
const AL_MERIT = 'example-state-al-merit';
const TX_GRANT = 'example-state-tx-grant';
const FIRST_GEN = 'example-private-first-gen';
const GRAD_FELLOW = 'example-fellowship-grad';
const find = (id: string) => REAL_PROGRAMS.find((s) => s.id === id)!;
const linkOk = (u: string | undefined) => !u || u.startsWith('https://');

let passed = 0;
const test = (name: string, fn: () => void) => {
  fn();
  passed++;
  console.log('ok -', name);
};

test('weights sum to 100', () => {
  assert.equal(Object.values(WEIGHTS_STANDARD).reduce((a, b) => a + b, 0), 100);
  assert.equal(Object.values(WEIGHTS_TALENT).reduce((a, b) => a + b, 0), 100);
});

test('scores are within 0-100 for every program and profile variant', () => {
  const variants: StudentProfile[] = [
    base,
    { ...base, hasSpecialTalent: true, talents: ['Varsity / Recruited athlete'] },
    { ...base, level: 'graduate', collegeName: null, gpa: 4, testType: 'GRE', testScore: 330 },
    { ...base, gpa: 0, incomeIdx: 5 },
  ];
  for (const p of variants) {
    for (const m of matchAll(ALL_SCHOLARSHIPS, p, { includeSamples: true })) {
      assert.ok(m.score >= 0 && m.score <= 100, `${m.scholarship.name} -> ${m.score}`);
    }
  }
});

test('undergrad and grad are separated', () => {
  const ug = matchAll(REAL_PROGRAMS, base);
  const gr = matchAll(REAL_PROGRAMS, { ...base, level: 'graduate' });
  assert.ok(ug.some((m) => m.scholarship.id === NEED));
  assert.ok(!gr.some((m) => m.scholarship.id === NEED));
  assert.ok(gr.some((m) => m.scholarship.id === GRAD_LOAN || m.scholarship.id === GRAD_FELLOW));
  assert.ok(!ug.some((m) => m.scholarship.id === GRAD_LOAN));
});

test('state programs only appear for residents', () => {
  const al = matchAll(REAL_PROGRAMS, base).map((m) => m.scholarship.id);
  assert.ok(al.includes(AL_GRANT));
  assert.ok(!al.includes(TX_GRANT));
  const tx = matchAll(REAL_PROGRAMS, { ...base, state: 'TX', collegeName: null }).map((m) => m.scholarship.id);
  assert.ok(tx.includes(TX_GRANT));
  assert.ok(!tx.includes(AL_GRANT));
});

test('sample data is hidden by default and school-specific', () => {
  assert.ok(!matchAll(ALL_SCHOLARSHIPS, base).some((m) => m.scholarship.dataStatus === 'sample'));
  const withSamples = matchAll(ALL_SCHOLARSHIPS, base, { includeSamples: true });
  assert.ok(withSamples.some((m) => m.scholarship.id === 'sample-esu-tiger'));
  assert.ok(!withSamples.some((m) => m.scholarship.id === 'sample-eau-pres'));
});

test('a school business award needs the Business major', () => {
  const noMajor = matchAll(ALL_SCHOLARSHIPS, { ...base, majorGroup: 'Engineering' }, { includeSamples: true });
  assert.ok(!noMajor.some((m) => m.scholarship.id === 'sample-esu-biz'));
  const biz = matchAll(ALL_SCHOLARSHIPS, { ...base, majorGroup: 'Business & Economics' }, { includeSamples: true });
  assert.ok(biz.some((m) => m.scholarship.id === 'sample-esu-biz'));
});

test('GPA below the minimum excludes the award', () => {
  const ok = matchAll(REAL_PROGRAMS, { ...base, gpa: 3.2 }).map((m) => m.scholarship.id);
  assert.ok(ok.includes(AL_MERIT));
  const low = matchAll(REAL_PROGRAMS, { ...base, gpa: 2.5 }).map((m) => m.scholarship.id);
  assert.ok(!low.includes(AL_MERIT));
});

test('income above an award cap excludes it; lower income scores higher on need-based awards', () => {
  const rich = matchAll(REAL_PROGRAMS, { ...base, incomeIdx: 5 }).map((m) => m.scholarship.id);
  assert.ok(!rich.includes(NEED));
  const poor = scoreScholarship(find(NEED), { ...base, incomeIdx: 0 })!;
  const mid = scoreScholarship(find(NEED), { ...base, incomeIdx: 2 })!;
  assert.ok(poor.score > mid.score);
});

test('background-targeted awards require the matching background', () => {
  const none = matchAll(REAL_PROGRAMS, base).map((m) => m.scholarship.id);
  assert.ok(!none.includes(FIRST_GEN));
  const fg = matchAll(REAL_PROGRAMS, { ...base, firstGen: true }).map((m) => m.scholarship.id);
  assert.ok(fg.includes(FIRST_GEN));
});

test('special talent mode uses the talent weights', () => {
  const s = find(NEED);
  const std = scoreScholarship(s, base)!;
  const tal = scoreScholarship(s, { ...base, hasSpecialTalent: true, talents: ['Visual arts / Design'] })!;
  assert.equal(std.breakdown.talent.max, 0);
  assert.equal(tal.breakdown.talent.max, 20);
  assert.equal(tal.breakdown.academic.max, 25);
  assert.equal(std.breakdown.academic.max, 40);
});

test('higher GPA gives a higher score on the same award', () => {
  const s = find(AL_MERIT);
  const lo = scoreScholarship(s, { ...base, gpa: 3.0 })!;
  const hi = scoreScholarship(s, { ...base, gpa: 4.0 })!;
  assert.ok(hi.score > lo.score);
});

test('school name matching tolerates "The" and campus suffixes', () => {
  assert.ok(sameSchool('The Example State University', 'Example State University'));
  assert.ok(sameSchool('Example Institute of Technology-Main Campus', 'Example Institute of Technology'));
  assert.ok(!sameSchool('Example State University at Northfield', 'Example State University'));
});

test('guide has steps for every program', () => {
  for (const s of REAL_PROGRAMS) {
    const steps = buildGuide(s, base, null);
    assert.ok(steps.length >= 4, s.id);
    assert.ok(steps.every((x) => x.title && x.detail));
  }
});

test('data integrity: unique ids, valid links, levels', () => {
  const ids = new Set<string>();
  for (const s of ALL_SCHOLARSHIPS) {
    assert.ok(!ids.has(s.id), `duplicate id ${s.id}`);
    ids.add(s.id);
    assert.ok(linkOk(s.url), s.id);
    assert.ok(s.levels.length > 0, s.id);
  }
});

test('every state has a name and an agency line, and any college or national link has an address', () => {
  assert.equal(STATES.length, 51);
  for (const st of STATES) assert.ok(st.name.length > 3 && st.agency.length > 5, st.code);
  for (const c of colleges as any[]) assert.ok(String(c.url).startsWith('http'), c.name);
  for (const l of NATIONAL_LINKS) assert.ok(l.url.startsWith('https://'), l.label);
});

test('report holds matches, steps and where-to-look-next, and leaves private answers out', () => {
  const ms = matchAll(REAL_PROGRAMS, base).slice(0, 5);
  assert.ok(ms.length >= 3, `only ${ms.length}`);
  const r = buildReport(ms, base, null, 'Sam');
  assert.equal(r.matches.length, ms.length);
  assert.ok(r.matches.every((m) => m.steps.length > 0 && (!m.url || m.url.startsWith('http'))));
  assert.ok(r.next.length >= NATIONAL_LINKS.length + 1);
  assert.ok(r.next[0].label.length > 5 && !r.next[0].url);
  const html = reportToHtml(r);
  assert.ok(html.includes('Where to look next'));
  assert.ok(!('incomeIdx' in r) && !JSON.stringify(r).includes('incomeIdx'));
  assert.ok(!html.includes('<script'));
});

test('program list: example programs, unique ids, sane fields', () => {
  assert.ok(REAL_PROGRAMS.length >= 3);
  const ids = new Set(REAL_PROGRAMS.map((x) => x.id));
  assert.equal(ids.size, REAL_PROGRAMS.length);
  const stateCodes = new Set(STATES.map((x) => x.code));
  for (const x of REAL_PROGRAMS) {
    assert.ok(x.name.length > 3 && x.provider.length > 2, x.id);
    assert.equal(x.dataStatus, 'program', x.id);
    assert.ok(linkOk(x.url), x.id);
    assert.ok(x.states === undefined || x.states.every((c) => stateCodes.has(c)), x.id);
    assert.ok(x.gpaMin === undefined || (x.gpaMin >= 0 && x.gpaMin <= 4), x.id);
    assert.ok(x.incomeMaxIdx === undefined || (x.incomeMaxIdx >= 0 && x.incomeMaxIdx <= 5), x.id);
  }
});

test('a typical undergraduate gets matches', () => {
  const ms = matchAll(REAL_PROGRAMS, base);
  assert.ok(ms.length >= 3, `only ${ms.length}`);
  assert.ok(ms.some((m) => m.scholarship.id === NEED));
});

console.log(`\n${passed} tests passed, ${REAL_PROGRAMS.length} example programs, ${ALL_SCHOLARSHIPS.length - REAL_PROGRAMS.length} sample entries`);