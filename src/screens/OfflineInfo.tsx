import React from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { OFFLINE_INTRO, OFFLINE_SECTIONS } from '../data/offlineGuide';
import { useOnline } from '../services/useOnline';
import { BrandLink, Button, Eyebrow, Panel, Rule } from '../ui/components';
import { WIDE, colors, fonts, type } from '../ui/theme';

/** Works with no internet: all the text ships inside the app. */
export default function OfflineInfo({ onClose, onHome }: { onClose: () => void; onHome: () => void }) {
  const online = useOnline();
  const { width } = useWindowDimensions();
  const wide = width >= WIDE;

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
    <View style={{ paddingHorizontal: 20, paddingVertical: wide ? 16 : 12, backgroundColor: colors.cream }}>
      <BrandLink onPress={onHome} style={!wide ? { fontSize: 22 } : undefined} />
    </View>
    <Rule />
    <ScrollView style={{ flex: 1 }} contentContainerStyle={[s.page, wide && { paddingHorizontal: 64 }]}>
      <View style={{ maxWidth: 820, width: '100%', alignSelf: 'center' }}>
        <Eyebrow>Offline guide</Eyebrow>
        <Text style={[wide ? type.display : type.displayMobile, { marginTop: 8 }]}>Offline guide</Text>

        <Panel color={online ? colors.sage : colors.mustard} style={{ marginTop: 22, padding: 18 }}>
          <Text style={type.label}>{online ? 'You are online.' : 'You are not connected to the internet.'}</Text>
          <Text style={[type.body, { marginTop: 4 }]}>
            {online
              ? 'This page also works with no connection, so it is safe to keep for later.'
              : 'Matching still works, because it runs on this device. Come back to the internet when you are ready to apply.'}
          </Text>
        </Panel>

        <Text style={[type.body, { marginTop: 26 }]}>{OFFLINE_INTRO}</Text>

        {OFFLINE_SECTIONS.map((sec) => (
          <Panel key={sec.title} color={sec.color} style={{ marginTop: 18, padding: 24 }}>
            <Text style={type.h3}>{sec.title}</Text>
            {sec.paragraphs?.map((p) => <Text key={p} style={[type.body, { marginTop: 8 }]}>{p}</Text>)}
            {sec.steps?.map((t, i) => (
              <View key={t} style={s.step}>
                <View style={s.badge}><Text style={s.num}>{i + 1}</Text></View>
                <Text style={[type.body, { flex: 1 }]}>{t}</Text>
              </View>
            ))}
          </Panel>
        ))}

        <View style={{ marginTop: 36, alignItems: 'flex-start' }}>
          <Button label="back to the app" onPress={onClose} />
        </View>
      </View>
    </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingVertical: 28, paddingBottom: 60 },
  step: { flexDirection: 'row', gap: 14, marginTop: 10, alignItems: 'flex-start' },
  badge: { width: 28, height: 28, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center', marginTop: -1 },
  num: { fontFamily: fonts.sansSemi, fontSize: 14, color: colors.cream },
});