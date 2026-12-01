import React from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { WEIGHTS_STANDARD, WEIGHTS_TALENT } from '../engine/matcher';
import { Eyebrow, FadeIn, Panel, ProgressBar, Rule } from '../ui/components';
import { WIDE, colors, fonts, type } from '../ui/theme';

const ROWS: { key: keyof typeof WEIGHTS_STANDARD; label: string; detail: string }[] = [
  { key: 'academic', label: 'Academic standing', detail: 'GPA, test scores, class rank, and activities such as band, cheer and sports in standard mode.' },
  { key: 'finance', label: 'Household finances', detail: 'Income bracket, Student Aid Index (formerly EFC) and assets. Counts only for need-based awards.' },
  { key: 'demographic', label: 'Demographics', detail: 'State, ethnic background, disability, first-generation, military and foster care.' },
  { key: 'major', label: 'Field of study', detail: 'Does your field match the award’s rules?' },
  { key: 'talent', label: 'Special talents', detail: 'Varsity sport, arts, competitions and awards. Used only if you said you have a special talent.' },
  { key: 'interests', label: 'Interests', detail: 'Hobbies, volunteer work and leadership.' },
];

function Weights({ title, w }: { title: string; w: typeof WEIGHTS_STANDARD }) {
  return (
    <Panel style={{ flex: 1 }}>
      <Text style={type.h3}>{title}</Text>
      {ROWS.filter((r) => w[r.key] > 0).map((r) => (
        <View key={r.key} style={{ marginTop: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={type.label}>{r.label}</Text>
            <Text style={{ fontFamily: fonts.serif, fontSize: 22, lineHeight: 22, color: colors.ink }}>{w[r.key]}</Text>
          </View>
          <ProgressBar value={w[r.key]} max={40} height={3} />
          <Text style={[type.small, { marginTop: 6 }]}>{r.detail}</Text>
        </View>
      ))}
    </Panel>
  );
}

const Mono = ({ children }: { children: string }) => (
  <Text style={s.mono}>{children}</Text>
);

export default function HowItWorks() {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ paddingBottom: 72 }}>
      <View style={s.wrap}>
        <FadeIn style={{ paddingTop: 48 }}>
          <Eyebrow>The formula</Eyebrow>
          <Text style={[wide ? type.display : type.displayMobile, { marginTop: 14 }]}>
            How your match score{'\n'}
            <Text style={{ fontFamily: fonts.serifItalic }}>works.</Text>
          </Text>
          <Text style={[type.bodySoft, { marginTop: 18, maxWidth: 560 }]}>
            Every award gets a score from 0 to 100. A higher score means a better fit, not a better chance of winning. Here is the whole formula.
          </Text>
        </FadeIn>

        <Panel color={colors.forest} border={false} style={{ marginTop: 36, padding: 28 }}>
          <Text style={[type.eyebrow, { color: colors.sage }]}>Score</Text>
          <Text style={[s.mono, { color: colors.cream, fontSize: 20, marginTop: 10 }]}>score = Σ ( weightₖ × fitₖ )</Text>
          <Text style={[type.body, { color: '#d9e6dd', marginTop: 12, maxWidth: 620 }]}>
            Each category k has a weight, which is its points out of 100, and a fit between 0 and 1. A fit of 1 earns all of that category’s points. The weights always add up to 100.
          </Text>
        </Panel>

        <Text style={[type.h2, { marginTop: 56 }]}>The <Text style={{ fontFamily: fonts.serifItalic }}>weights.</Text></Text>
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, marginTop: 18 }}>
          <Weights title="Standard" w={WEIGHTS_STANDARD} />
          <Weights title="With a special talent" w={WEIGHTS_TALENT} />
        </View>

        <Text style={[type.h2, { marginTop: 56 }]}>How each fit is <Text style={{ fontFamily: fonts.serifItalic }}>worked out.</Text></Text>
        <Panel color={colors.blush} border={false} style={{ marginTop: 18, padding: 24 }}>
          <Mono>{'Academic = 0.55·GPA + 0.20·Test + 0.10·Rank + 0.15·Activities\n(talent mode: 0.65·GPA + 0.20·Test + 0.15·Rank)'}</Mono>
          <Text style={[type.bodySoft, { marginTop: 10, fontSize: 15 }]}>
            GPA fit = 0.5 + 0.5 × (your GPA − award minimum) ÷ (4.0 − minimum). With no minimum it is GPA ÷ 4. Test fit scales SAT (400 to 1600), ACT (1 to 36) or GRE (260 to 340) to 0 to 1. Missing scores count as a neutral 0.5.
          </Text>
          <Rule color={colors.line} style={{ marginVertical: 18 }} />
          <Mono>{'Finance (need-based) = 0.5·(1 − income bracket ÷ 5) + 0.5·(1 − SAI ÷ 30,000)'}</Mono>
          <Text style={[type.bodySoft, { marginTop: 10, fontSize: 15 }]}>
            Assets lower it by 0.1 per level. Merit awards ignore finances and score a neutral 0.5. With no SAI, income alone is used.
          </Text>
          <Rule color={colors.line} style={{ marginVertical: 18 }} />
          <Mono>{'Demographic = 1 if you meet every group rule, else the award is removed'}</Mono>
          <Mono>{'Major = 1 match · 0.5 open to all · 0.3 undecided'}</Mono>
          <Mono>{'Interests = overlap ÷ min(award’s interests, 2)'}</Mono>
          <Mono>{'Talent = 1 if your talent matches the award'}</Mono>
        </Panel>

        <Text style={[type.h2, { marginTop: 56 }]}>Hard <Text style={{ fontFamily: fonts.serifItalic }}>filters.</Text></Text>
        <Text style={[type.bodySoft, { marginTop: 10, maxWidth: 640 }]}>
          Checked first. An award is removed, not just scored low, if it is for the other level (undergraduate or graduate); your GPA is below its minimum; you do not live in its state; your income bracket is above its cap; your field or background does not match a requirement; or it is tied to a different college than yours.
        </Text>

        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, marginTop: 40 }}>
          <Panel color={colors.sage} border={false} style={{ flex: 1 }}>
            <Text style={type.h3}>Privacy</Text>
            <Text style={[type.body, { marginTop: 8 }]}>
              Matching happens on your device. We save your name, email and sign-up date, nothing else. Income, assets, background and results are never saved or sent.
            </Text>
          </Panel>
          <Panel color={colors.tan} border={false} style={{ flex: 1 }}>
            <Text style={type.h3}>Check before you apply</Text>
            <Text style={[type.body, { marginTop: 8 }]}>
              Awards change every year. Confirm amounts, deadlines and rules on each official site. “Sample” entries are examples, not verified facts. This list is a strong start, not every award in the country.
            </Text>
          </Panel>
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { paddingHorizontal: 24, width: '100%', maxWidth: 1000, alignSelf: 'center' },
  mono: { fontFamily: fonts.mono, fontSize: 14, lineHeight: 22, color: colors.ink, marginTop: 6 },
});