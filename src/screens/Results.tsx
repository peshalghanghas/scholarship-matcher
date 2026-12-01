import React, { useMemo, useState } from 'react';
import { Alert, Linking, Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { ALL_SCHOLARSHIPS, STATES_WITH_PROGRAMS } from '../data/scholarships';
import { stateAgency, stateName } from '../data/states';
import { College, Match, StudentProfile } from '../types';
import { matchAll } from '../engine/matcher';
import { buildGuide, generalChecklist } from '../engine/guide';
import { downloadCsv, downloadPdf } from '../engine/export';
import {
  Button, CategoryLabel, Chip, Eyebrow, FadeIn, GhostButton, Panel, ProgressBar, Rule, ScoreFigure, Tag, TextLink, Toggle,
} from '../ui/components';
import { WIDE, categoryColor, colors, fonts, type } from '../ui/theme';
import { useOnline } from '../services/useOnline';
import LinkOffline from './LinkOffline';

const PAGE = 15;
const CATS = ['All', 'Federal', 'State', 'Institutional', 'Private', 'Fellowship'];

function BreakdownRow({ label, score, max }: { label: string; score: number; max: number }) {
  if (max === 0) return null;
  return (
    <View style={{ marginTop: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
        <Text style={type.small}>{label}</Text>
        <Text style={type.small}>{score} / {max}</Text>
      </View>
      <ProgressBar value={score} max={max} height={3} />
    </View>
  );
}

function MatchCard({ m, p, college, index, wide, onLink }: { m: Match; p: StudentProfile; college: College | null; index: number; wide: boolean; onLink: (url: string) => void }) {
  const [openCard, setOpenCard] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const sc = m.scholarship;
  const guide = useMemo(() => (showGuide ? buildGuide(sc, p, college) : []), [showGuide, sc, p, college]);

  return (
    <FadeIn delay={Math.min(index, 8) * 50}>
      <View style={s.card}>
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 28 : 14 }}>
          <View style={{ width: wide ? 120 : 110 }}>
            <ScoreFigure score={m.score} size={56} />
          </View>
          <View style={wide ? { flex: 1 } : undefined}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <CategoryLabel label={`${sc.category} ${sc.kind}`} color={categoryColor[sc.category]} />
              {sc.dataStatus === 'sample' ? <Tag label="Sample" /> : null}
            </View>
            <Text style={[type.h3, { marginTop: 8 }]}>{sc.name}</Text>
            <Text style={[type.small, { marginTop: 2 }]}>{sc.provider}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 24, rowGap: 2, marginTop: 12 }}>
              <Text style={s.amount}>{sc.amountText}</Text>
              <Text style={type.small}>Deadline: {sc.deadline}</Text>
            </View>
            <View style={{ marginTop: 14, alignSelf: 'flex-start' }}>
              <TextLink label={openCard ? 'Hide details' : 'Why it matched and how to apply'} onPress={() => setOpenCard(!openCard)} />
            </View>
          </View>
        </View>

        {openCard ? (
          <View style={{ marginTop: 20 }}>
            <Rule color={colors.line} />
            {sc.notes ? <Panel color={colors.blush} border={false} style={{ marginTop: 18, padding: 14 }}><Text style={[type.small, { color: colors.ink }]}>{sc.notes}</Text></Panel> : null}
            <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 40 : 0, marginTop: 18 }}>
              <View style={wide ? { flex: 1 } : undefined}>
                <Text style={type.label}>Why you matched</Text>
                {m.reasons.map((r) => <Text key={r} style={[type.body, { marginTop: 6 }]}>—  {r}</Text>)}
              </View>
              <View style={wide ? { flex: 1 } : { marginTop: 20 }}>
                <Text style={type.label}>Score breakdown</Text>
                <BreakdownRow label="Academic standing" {...m.breakdown.academic} />
                <BreakdownRow label="Household finances" {...m.breakdown.finance} />
                <BreakdownRow label="Demographics and eligibility" {...m.breakdown.demographic} />
                <BreakdownRow label="Field of study" {...m.breakdown.major} />
                <BreakdownRow label="Special talents" {...m.breakdown.talent} />
                <BreakdownRow label="Interests" {...m.breakdown.interests} />
              </View>
            </View>

            <View style={s.actions}>
              <Button label={showGuide ? 'hide steps' : 'step-by-step guide'} onPress={() => setShowGuide(!showGuide)} style={{ flex: 1 }} />
              <GhostButton label="official site" onPress={() => onLink(sc.url)} style={{ flex: 1 }} />
            </View>

            {showGuide ? (
              <View style={{ marginTop: 18 }}>
                {guide.map((g, i) => (
                  <View key={g.title} style={s.step}>
                    <Text style={s.stepNum}>{i + 1}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={type.label}>{g.title}</Text>
                      <Text style={[type.bodySoft, { fontSize: 15, lineHeight: 23, marginTop: 2 }]}>{g.detail}</Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}
            <Text style={[type.small, { marginTop: 16 }]}>Always confirm amounts, deadlines and rules on the official site.</Text>
          </View>
        ) : null}
      </View>
    </FadeIn>
  );
}

export default function Results({
  profile, college, name, onEdit, onRestart,
}: { profile: StudentProfile; college: College | null; name: string; onEdit: () => void; onRestart: () => void }) {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE;
  const [cat, setCat] = useState('All');
  const [samples, setSamples] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const online = useOnline();
  const [blockedUrl, setBlockedUrl] = useState<string | null>(null);

  // With no connection, show a plain explanation page instead of a browser error page.
  const openLink = (url: string) => {
    if (!online) { setBlockedUrl(url); return; }
    Linking.openURL(url).catch(() => setBlockedUrl(url));
  };

  const all = useMemo(() => matchAll(ALL_SCHOLARSHIPS, profile, { includeSamples: samples }), [profile, samples]);
  const list = useMemo(() => (cat === 'All' ? all : all.filter((m) => m.scholarship.category === cat)), [all, cat]);
  const counts = useMemo(() => {
    const c: Record<string, number> = { All: all.length };
    for (const m of all) c[m.scholarship.category] = (c[m.scholarship.category] ?? 0) + 1;
    return c;
  }, [all]);

  const stateCovered = STATES_WITH_PROGRAMS.includes(profile.state);
  const checklist = useMemo(() => generalChecklist(profile), [profile]);
  const grad = profile.level === 'graduate';
  const first = name.split(' ')[0] || 'you';
  const top = all[0];

  const run = async (fn: () => Promise<void>) => {
    try { await fn(); } catch { Alert.alert('Download failed', 'Please try again.'); }
  };

  if (blockedUrl) {
    return (
      <LinkOffline
        url={blockedUrl}
        online={online}
        onPdf={() => run(() => downloadPdf(list, profile, college, name))}
        onRetry={() => { if (online) Linking.openURL(blockedUrl).then(() => setBlockedUrl(null)).catch(() => {}); }}
        onBack={() => setBlockedUrl(null)}
      />
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ paddingBottom: 72 }}>
      {/* Hero: split blocks */}
      <View style={{ flexDirection: wide ? 'row' : 'column' }}>
        <View style={[s.heroLeft, wide && { flex: 6, padding: 56 }]}>
          <Eyebrow>Your results</Eyebrow>
          <Text style={[wide ? type.display : type.displayMobile, { marginTop: 14 }]}>
            {all.length} matches,{'\n'}
            <Text style={{ fontFamily: fonts.serifItalic }}>{first}.</Text>
          </Text>
          <Text style={[type.bodySoft, { marginTop: 16 }]}>
            {grad ? 'Graduate' : 'Undergraduate'} student in {stateName(profile.state)}{profile.collegeName ? `, ${profile.collegeName}` : ''}. Each award is scored out of 100.
          </Text>
        </View>
        <View style={[s.heroRight, wide && { flex: 4, padding: 56 }]}>
          <Eyebrow>Strongest match</Eyebrow>
          {top ? (
            <>
              <Text style={[type.h3, { marginTop: 14, marginBottom: 18 }]}>{top.scholarship.name}</Text>
              <ScoreFigure score={top.score} size={72} />
            </>
          ) : (
            <Text style={[type.body, { marginTop: 14 }]}>No matches yet. Try editing your answers.</Text>
          )}
        </View>
      </View>
      <Rule />

      <View style={s.wrap}>
        {/* Downloads */}
        <Panel color={colors.blush} border={false} style={{ marginTop: 36, padding: 26 }}>
          <Text style={type.h3}>Take it with you</Text>
          <Text style={[type.bodySoft, { marginTop: 6, maxWidth: 620 }]}>
            Your PDF has the matches, deadlines, links and application steps, and where to look next. Your income and background answers are left out.
          </Text>
          <View style={[s.actions, { maxWidth: 560 }]}>
            <Button label="download pdf" onPress={() => run(() => downloadPdf(list, profile, college, name))} style={{ flex: 1 }} />
            <GhostButton label={Platform.OS === 'web' ? 'download csv' : 'share list'} onPress={() => run(() => downloadCsv(list, profile))} style={{ flex: 1 }} />
          </View>
          <Text style={[type.small, { marginTop: 10 }]}>The PDF is made on your device, so it also works with no internet.</Text>
        </Panel>

        {/* Start here */}
        <Text style={[type.h2, { marginTop: 48 }]}>Start here, <Text style={{ fontFamily: fonts.serifItalic }}>everyone.</Text></Text>
        <View style={{ marginTop: 14 }}>
          {checklist.map((c, i) => (
            <View key={c}>
              <Rule color={colors.line} />
              <View style={{ flexDirection: 'row', gap: 18, paddingVertical: 14, alignItems: 'baseline' }}>
                <Text style={{ fontFamily: fonts.serif, fontSize: 28, color: colors.ink, minWidth: 30 }}>{i + 1}</Text>
                <Text style={[type.body, { flex: 1 }]}>{c}</Text>
              </View>
            </View>
          ))}
          <Rule color={colors.line} />
        </View>

        {!stateCovered ? (
          <Panel color={colors.tan} border={false} style={{ marginTop: 28, padding: 16 }}>
            <Text style={[type.small, { color: colors.ink }]}>
              We do not have specific {stateName(profile.state)} programs yet. Check {stateAgency(profile.state)} directly. National and federal awards are still shown below.
            </Text>
          </Panel>
        ) : null}

        {/* Matches */}
        <Text style={[type.h2, { marginTop: 56 }]}>Your <Text style={{ fontFamily: fonts.serifItalic }}>matches.</Text></Text>
        <View style={s.filters}>
          {CATS.filter((c) => c === 'All' || counts[c]).map((c) => (
            <Chip key={c} label={`${c} (${counts[c] ?? 0})`} selected={cat === c} onPress={() => { setCat(c); setShown(PAGE); }} />
          ))}
        </View>
        <Toggle label="Include sample school awards" sub="Example entries with unverified amounts and deadlines" value={samples} onChange={(v) => { setSamples(v); setShown(PAGE); }} />

        <View style={{ marginTop: 24, gap: 16 }}>
          {list.slice(0, shown).map((m, i) => (
            <MatchCard key={m.scholarship.id} m={m} p={profile} college={college} index={i} wide={wide} onLink={openLink} />
          ))}
          {list.length === 0 ? (
            <Panel><Text style={type.body}>No matches in this group. Try another group or edit your answers.</Text></Panel>
          ) : null}
          {shown < list.length ? <GhostButton label={`show more (${list.length - shown} left)`} onPress={() => setShown(shown + PAGE)} /> : null}
        </View>

        <View style={[s.actions, { marginTop: 40, maxWidth: 520 }]}>
          <GhostButton label="edit my answers" onPress={onEdit} style={{ flex: 1 }} />
          <GhostButton label="start over" onPress={onRestart} style={{ flex: 1 }} />
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  heroLeft: { backgroundColor: colors.cream, paddingHorizontal: 24, paddingVertical: 36, justifyContent: 'center' },
  heroRight: { backgroundColor: colors.mustard, paddingHorizontal: 24, paddingVertical: 32, justifyContent: 'center' },
  wrap: { paddingHorizontal: 24, width: '100%', maxWidth: 1040, alignSelf: 'center' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 18, marginBottom: 8 },
  card: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.ink, padding: 24 },
  amount: { fontFamily: fonts.sansSemi, fontSize: 16, color: colors.ink },
  step: { flexDirection: 'row', gap: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.line },
  stepNum: { fontFamily: fonts.serif, fontSize: 30, lineHeight: 32, color: colors.ink, minWidth: 28 },
});