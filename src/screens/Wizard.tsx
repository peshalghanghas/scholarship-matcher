import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import collegesJson from '../data/colleges.json';
import { STATES } from '../data/states';
import {
  ASSET_BRACKETS, ETHNICITIES, EXTRACURRICULARS, INCOME_BRACKETS, INTERESTS, MAJORS, TALENTS, TEST_TYPES,
} from '../data/options';
import { College, StudentProfile } from '../types';
import {
  Button, ChipGroup, Dropdown, Eyebrow, FadeIn, Field, GhostButton, Label, Panel, Segmented, Toggle,
} from '../ui/components';
import { WIDE, colors, fonts, stepColors, type } from '../ui/theme';

const COLLEGES = collegesJson as College[];
const NONE = '__none';

const RANKS = [
  { label: 'Top 1%', value: '1' }, { label: 'Top 5%', value: '5' }, { label: 'Top 10%', value: '10' },
  { label: 'Top 25%', value: '25' }, { label: 'Top 50%', value: '50' }, { label: 'Below top 50%', value: '75' },
  { label: 'Not sure / not ranked', value: NONE },
];

interface Form {
  level: 'undergraduate' | 'graduate';
  state: string;
  college: string;
  gpa: string;
  testType: string;
  testScore: string;
  rank: string;
  extras: string[];
  special: boolean;
  income: string;
  assets: string;
  sai: string;
  ethnicity: string;
  firstGen: boolean;
  disability: boolean;
  military: boolean;
  foster: boolean;
  major: string;
  interests: string[];
  talents: string[];
}

const EMPTY: Form = {
  level: 'undergraduate', state: '', college: NONE, gpa: '', testType: TEST_TYPES[0], testScore: '', rank: NONE,
  extras: [], special: false, income: '', assets: '', sai: '', ethnicity: '', firstGen: false, disability: false,
  military: false, foster: false, major: '', interests: [], talents: [],
};

export function profileToForm(p: StudentProfile | null): Form {
  if (!p) return EMPTY;
  return {
    level: p.level, state: p.state, college: p.collegeName ?? NONE, gpa: String(p.gpa),
    testType: p.testType === 'none' ? TEST_TYPES[0] : p.testType, testScore: p.testScore === null ? '' : String(p.testScore),
    rank: p.classRankPct === null ? NONE : String(p.classRankPct), extras: p.extracurriculars, special: p.hasSpecialTalent,
    income: p.incomeIdx === null ? '' : INCOME_BRACKETS[p.incomeIdx], assets: p.assetsIdx === null ? '' : ASSET_BRACKETS[p.assetsIdx],
    sai: p.sai === null ? '' : String(p.sai), ethnicity: p.ethnicity ?? '', firstGen: p.firstGen, disability: p.disability,
    military: p.militaryFamily, foster: p.fosterCare, major: p.majorGroup ?? '', interests: p.interests, talents: p.talents,
  };
}

const STEPS = [
  { title: 'About you', note: 'Tell us who you are and where you study. Your state unlocks state grants, and your college unlocks its own awards.' },
  { title: 'Academics', note: 'Grades and test scores shape the academic part of your score. Skip anything you do not have.' },
  { title: 'Finances', note: 'Need-based awards look at household finances. These answers stay on this screen and are never saved.' },
  { title: 'Background', note: 'Some awards are meant for specific groups. Share only what you are comfortable with. Nothing here is saved.' },
  { title: 'Field and interests', note: 'Your field of study and interests narrow the list to awards that look for them.' },
  { title: 'Special talents', note: 'A special talent counts for 20 points of your score. Pick the ones you can show with a record, audition or portfolio.' },
];

function PrivacyNote({ text }: { text: string }) {
  return (
    <Panel color={colors.blush} border={false} style={{ marginTop: 18, padding: 14 }}>
      <Text style={[type.small, { color: colors.ink }]}>{text}</Text>
    </Panel>
  );
}

export default function Wizard({
  name, initial, onDone,
}: { name: string; initial: StudentProfile | null; onDone: (p: StudentProfile, college: College | null) => void }) {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE;
  const [f, setF] = useState<Form>(() => profileToForm(initial));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const grad = f.level === 'graduate';

  const activeSteps = useMemo(() => (f.special ? STEPS : STEPS.slice(0, 5)), [f.special]);
  const total = activeSteps.length;

  const collegeOptions = useMemo(() => {
    const inState = f.state ? COLLEGES.filter((c) => c.state === f.state) : COLLEGES;
    return [
      { label: 'Still deciding / my college is not listed', value: NONE },
      ...inState.map((c) => ({ label: c.name, value: c.name, sub: [c.city, c.state].filter(Boolean).join(', ') })),
    ];
  }, [f.state]);

  const testMax = f.testType === 'SAT' ? [400, 1600] : f.testType === 'ACT' ? [1, 36] : [260, 340];

  const validate = (i: number): string[] => {
    const e: string[] = [];
    if (i === 0 && !f.state) e.push('Choose the state you live in.');
    if (i === 1) {
      const g = parseFloat(f.gpa);
      if (!f.gpa || isNaN(g) || g < 0 || g > 4) e.push('Enter your GPA on a 4.0 scale (for example 3.5).');
      if (f.testType !== TEST_TYPES[0]) {
        const sc = parseFloat(f.testScore);
        if (f.testScore && (isNaN(sc) || sc < testMax[0] || sc > testMax[1])) {
          e.push(`${f.testType} scores run from ${testMax[0]} to ${testMax[1]}.`);
        }
      }
    }
    if (i === 2 && !f.income) e.push('Choose an income range, or the closest one. It is never saved.');
    return e;
  };

  const next = () => {
    const e = validate(step);
    setErrors(e);
    if (e.length) return;
    if (step < total - 1) setStep(step + 1);
    else finish();
  };

  const finish = () => {
    for (let i = 0; i < total; i++) {
      const e = validate(i);
      if (e.length) { setStep(i); setErrors(e); return; }
    }
    const college = COLLEGES.find((c) => c.name === f.college && (!f.state || c.state === f.state)) ?? null;
    const testType = f.testType === TEST_TYPES[0] ? 'none' : (f.testType as 'SAT' | 'ACT' | 'GRE');
    const profile: StudentProfile = {
      level: f.level,
      state: f.state,
      collegeName: f.college === NONE ? null : f.college,
      gpa: parseFloat(f.gpa),
      testType,
      testScore: testType !== 'none' && f.testScore ? parseFloat(f.testScore) : null,
      classRankPct: grad || f.rank === NONE ? null : parseInt(f.rank, 10),
      extracurriculars: f.special ? [] : f.extras,
      incomeIdx: f.income ? INCOME_BRACKETS.indexOf(f.income) : null,
      assetsIdx: f.assets ? ASSET_BRACKETS.indexOf(f.assets) : null,
      sai: f.sai.trim() !== '' && !isNaN(parseFloat(f.sai)) ? parseFloat(f.sai) : null,
      ethnicity: f.ethnicity && f.ethnicity !== 'Prefer not to say' ? f.ethnicity : null,
      firstGen: f.firstGen,
      disability: f.disability,
      militaryFamily: f.military,
      fosterCare: f.foster,
      majorGroup: f.major || null,
      interests: f.interests,
      hasSpecialTalent: f.special,
      talents: f.special ? f.talents : [],
    };
    onDone(profile, college);
  };

  const info = activeSteps[step];
  const panelColor = stepColors[step % stepColors.length];

  const sidePanel = (
    <View style={[s.side, { backgroundColor: panelColor }, wide && { flex: 4, padding: 56, justifyContent: 'space-between' }]}>
      <View>
        <Eyebrow>Hello, {name.split(' ')[0] || 'there'}</Eyebrow>
        <View style={s.segments}>
          {activeSteps.map((_, i) => (
            <View key={i} style={[s.segment, { backgroundColor: i <= step ? colors.ink : 'rgba(23,19,15,0.2)' }]} />
          ))}
        </View>
        <Text style={[type.eyebrow, { marginTop: 10 }]}>Step {step + 1} of {total}</Text>
      </View>
      <View style={{ marginTop: wide ? 0 : 20 }}>
        <Text style={wide ? { fontFamily: fonts.serif, fontSize: 56, lineHeight: 58, color: colors.ink } : type.h2}>{info.title}.</Text>
        <Text style={[type.body, { marginTop: 14, maxWidth: 380 }]}>{info.note}</Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
      <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column' }}>
        {sidePanel}
        <View style={[s.formCol, wide && { flex: 6, padding: 56 }]}>
          <FadeIn key={step} style={{ width: '100%', maxWidth: 580 }}>
            {step === 0 && (
              <>
                <Label>I am a</Label>
                <Segmented
                  value={f.level}
                  onChange={(v) => set('level', v as Form['level'])}
                  options={[
                    { label: 'Undergraduate', value: 'undergraduate', sub: 'Bachelor’s or associate degree' },
                    { label: 'Graduate', value: 'graduate', sub: 'Master’s, doctoral or professional' },
                  ]}
                />
                <Dropdown label="State where you live" hint="Used to find your state’s grants" value={f.state || null}
                  options={STATES.map((st) => ({ label: st.name, value: st.code }))}
                  onChange={(v) => { set('state', v); set('college', NONE); }} placeholder="Choose your state" searchable />
                <Dropdown label={grad ? 'Graduate school (current or planned)' : 'College (current or planned)'}
                  hint={`Pick from colleges in your state, or choose “still deciding”. ${COLLEGES.length > 200 ? `${COLLEGES.length.toLocaleString()} institutions loaded.` : 'Run the Scorecard script to load every U.S. college.'}`}
                  value={f.college} options={collegeOptions} onChange={(v) => set('college', v)} searchable />
              </>
            )}

            {step === 1 && (
              <>
                <Field label={grad ? 'Undergraduate GPA (4.0 scale)' : 'GPA (4.0 scale)'} value={f.gpa} onChangeText={(t) => set('gpa', t.replace(/[^0-9.]/g, ''))}
                  placeholder="e.g. 3.5" keyboardType="decimal-pad" />
                <Dropdown label="Test score (optional)" hint={grad ? 'GRE combined verbal + quant (260 to 340)' : 'SAT or ACT'}
                  value={f.testType} options={(grad ? [TEST_TYPES[0], 'GRE'] : TEST_TYPES.slice(0, 3)).map((t) => ({ label: t, value: t }))}
                  onChange={(v) => { set('testType', v); set('testScore', ''); }} />
                {f.testType !== TEST_TYPES[0] ? (
                  <Field label={`${f.testType} score`} hint={`${testMax[0]} to ${testMax[1]}`} value={f.testScore}
                    onChangeText={(t) => set('testScore', t.replace(/[^0-9.]/g, ''))} keyboardType="number-pad" placeholder="Your score" />
                ) : null}
                {!grad ? (
                  <Dropdown label="Class rank (if your school ranks)" value={f.rank} options={RANKS} onChange={(v) => set('rank', v)} />
                ) : null}
                <Label>Do you have a special talent?</Label>
                <Toggle label="Yes: recruited athlete, arts, competitions or major awards" sub="This switches the scoring to give talent 20 points. See “How it works”."
                  value={f.special} onChange={(v) => set('special', v)} />
                {!f.special ? (
                  <>
                    <Label hint="Pick any that apply. These count toward your academic score.">Activities</Label>
                    <ChipGroup options={EXTRACURRICULARS} values={f.extras} onChange={(v) => set('extras', v)} />
                  </>
                ) : null}
              </>
            )}

            {step === 2 && (
              <>
                <PrivacyNote text="Used only on this device to find need-based awards. Never saved or sent." />
                <Dropdown label={grad ? 'Your yearly income (and spouse’s, if married)' : 'Household income per year'}
                  hint={grad ? 'Graduate students are usually independent, so use your own income.' : 'Parents’ income if you are a dependent student.'}
                  value={f.income || null} options={INCOME_BRACKETS.map((b) => ({ label: b, value: b }))} onChange={(v) => set('income', v)} placeholder="Choose a range" />
                <Dropdown label="Savings and assets (optional)" value={f.assets || null}
                  options={[{ label: 'Skip', value: '' }, ...ASSET_BRACKETS.map((b) => ({ label: b, value: b }))]}
                  onChange={(v) => set('assets', v)} placeholder="Choose a range" />
                <Field label="Student Aid Index, SAI (optional)" hint="Formerly called EFC. Find it on your FAFSA Submission Summary. It can be as low as -1500."
                  value={f.sai} onChangeText={(t) => set('sai', t.replace(/[^0-9-]/g, ''))} placeholder="e.g. 4500" keyboardType="numbers-and-punctuation" />
              </>
            )}

            {step === 3 && (
              <>
                <PrivacyNote text="Answer only what you are comfortable sharing. Nothing here is saved." />
                <Dropdown label="Ethnic background (optional)" value={f.ethnicity || null} options={ETHNICITIES.map((e) => ({ label: e, value: e }))}
                  onChange={(v) => set('ethnicity', v)} placeholder="Choose one" />
                <View style={{ marginTop: 14 }}>
                  <Toggle label="First in my family to go to college" value={f.firstGen} onChange={(v) => set('firstGen', v)} />
                  <Toggle label="I have a disability" value={f.disability} onChange={(v) => set('disability', v)} />
                  <Toggle label="Military or veteran family" sub="You, your spouse or your parent served or died in service" value={f.military} onChange={(v) => set('military', v)} />
                  <Toggle label="Foster care experience" value={f.foster} onChange={(v) => set('foster', v)} />
                </View>
              </>
            )}

            {step === 4 && (
              <>
                <Dropdown label="Field of study" value={f.major || null} options={MAJORS.map((m) => ({ label: m, value: m }))}
                  onChange={(v) => set('major', v)} placeholder="Choose your field" />
                <Label hint="Pick any that fit. Some awards look for these.">Interests and service</Label>
                <ChipGroup options={INTERESTS} values={f.interests} onChange={(v) => set('interests', v)} />
              </>
            )}

            {step === 5 && (
              <>
                <Label hint="Pick the talents you can show with a record, audition or portfolio.">Your special talents</Label>
                <ChipGroup options={TALENTS} values={f.talents} onChange={(v) => set('talents', v)} />
              </>
            )}

            {errors.length ? <View style={{ marginTop: 18 }}>{errors.map((e) => <Text key={e} style={s.error}>{e}</Text>)}</View> : null}

            <View style={s.nav}>
              {step > 0 ? <GhostButton label="back" onPress={() => { setErrors([]); setStep(step - 1); }} style={{ flex: 1 }} /> : null}
              <Button label={step === total - 1 ? 'find my matches' : 'next'} onPress={next} style={{ flex: 2 }} />
            </View>
          </FadeIn>
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  side: { paddingHorizontal: 24, paddingVertical: 28 },
  segments: { flexDirection: 'row', gap: 6, marginTop: 18 },
  segment: { flex: 1, height: 3, maxWidth: 56 },
  formCol: { backgroundColor: colors.cream, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 48, alignItems: 'flex-start' },
  error: { fontFamily: fonts.sansMedium, color: colors.danger, fontSize: 14, marginTop: 4 },
  nav: { flexDirection: 'row', gap: 12, marginTop: 32 },
});