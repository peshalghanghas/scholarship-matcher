import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { InstrumentSerif_400Regular, InstrumentSerif_400Regular_Italic } from '@expo-google-fonts/instrument-serif';
import { Jost_400Regular, Jost_500Medium, Jost_600SemiBold, Jost_700Bold } from '@expo-google-fonts/jost';
import { AuthProvider, useAuth } from './src/services/auth';
import AuthScreen from './src/screens/AuthScreen';
import Wizard from './src/screens/Wizard';
import Results from './src/screens/Results';
import HowItWorks from './src/screens/HowItWorks';
import OfflineInfo from './src/screens/OfflineInfo';
import { useOnline } from './src/services/useOnline';
import { HomeContext, useHome } from './src/services/home';
import { confirmAsk } from './src/ui/confirm';
import { College, StudentProfile } from './src/types';
import { BrandLink, Button, Rule, TextLink } from './src/ui/components';
import { WIDE, colors, fonts } from './src/ui/theme';

function Announcement({ online, onInfo }: { online: boolean; onInfo: () => void }) {
  return (
    <View style={[s.announce, !online && { backgroundColor: colors.ink }]}>
      <Text style={[s.announceText, !online && { color: colors.cream }]}>
        {online
          ? 'Free for undergraduate and graduate students. Always confirm details on the official site.'
          : 'You are offline. Matching and PDF saving still work.'}
        {'  '}
        <Text onPress={onInfo} style={{ textDecorationLine: 'underline', fontFamily: fonts.sansSemi }}>Offline guide</Text>
      </Text>
    </View>
  );
}

function Shell() {
  const { user, loading, signOut } = useAuth();
  const { width } = useWindowDimensions();
  const wide = width >= WIDE;
  const [tab, setTab] = useState<'match' | 'how'>('match');
  // Held in memory only. Closing the page erases it.
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [college, setCollege] = useState<College | null>(null);
  const [stage, setStage] = useState<'wizard' | 'results'>('wizard');
  const { requestHome, homeTick } = useHome();

  const logout = async () => {
    setProfile(null);
    setCollege(null);
    setStage('wizard');
    setTab('match');
    await signOut();
  };

  // The name at the top of every page leads back to the start page (sign up / log in).
  useEffect(() => {
    if (homeTick === 0 || !user) return;
    (async () => {
      const ok = await confirmAsk(
        'Go back to the start page?',
        user.guest
          ? 'You will leave guest mode and the answers on this device will be cleared.'
          : 'You will be logged out and the answers on this device will be cleared.',
      );
      if (ok) await logout();
    })();
  }, [homeTick]);

  if (loading) {
    return <View style={s.center}><ActivityIndicator size="large" color={colors.ink} /></View>;
  }
  if (!user) return <AuthScreen />;

  const nav = (
    <View style={{ flexDirection: 'row', gap: 28 }}>
      {([['match', 'Match'], ['how', 'How it works']] as const).map(([k, label]) => (
        <TextLink key={k} label={label} onPress={() => setTab(k)}
          style={{ textDecorationLine: tab === k ? 'underline' : 'none', fontFamily: tab === k ? fonts.sansSemi : fonts.sans, letterSpacing: 1.2, textTransform: 'uppercase', fontSize: 13 }} />
      ))}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <View style={[s.header, !wide && { paddingVertical: 12 }]}>
        <BrandLink onPress={requestHome} style={!wide ? { fontSize: 22 } : undefined} />
        {wide ? nav : null}
        <Button label={user.guest ? 'exit' : 'log out'} onPress={logout} style={{ paddingVertical: 10, paddingHorizontal: 18 }} />
      </View>
      {!wide ? <View style={s.navRow}>{nav}</View> : null}
      <Rule />

      <View style={{ flex: 1 }}>
        {tab === 'how' ? (
          <HowItWorks />
        ) : stage === 'results' && profile ? (
          <Results
            profile={profile}
            college={college}
            name={user.name}
            onEdit={() => setStage('wizard')}
            onRestart={() => { setProfile(null); setCollege(null); setStage('wizard'); }}
          />
        ) : (
          <Wizard
            name={user.name}
            initial={profile}
            onDone={(p, c) => { setProfile(p); setCollege(c); setStage('results'); }}
          />
        )}
      </View>
    </View>
  );
}

export default function App() {
  const online = useOnline();
  const [info, setInfo] = useState(false);
  const [homeTick, setHomeTick] = useState(0);
  const requestHome = useCallback(() => { setInfo(false); setHomeTick((t) => t + 1); }, []);
  const [loaded, error] = useFonts({
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
    Jost_400Regular,
    Jost_500Medium,
    Jost_600SemiBold,
    Jost_700Bold,
  });

  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: colors.cream }} />;

  return (
    <HomeContext.Provider value={{ requestHome, homeTick }}>
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.cream }}>
      <Announcement online={online} onInfo={() => setInfo(true)} />
      {/* The app stays mounted underneath, so nothing typed in the wizard is lost. */}
      <View style={{ flex: 1, display: info ? 'none' : 'flex' }}>
        <AuthProvider>
          <Shell />
        </AuthProvider>
      </View>
      {info ? <OfflineInfo onClose={() => setInfo(false)} onHome={requestHome} /> : null}
      <StatusBar style="dark" />
    </SafeAreaView>
    </HomeContext.Provider>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  announce: { backgroundColor: colors.mustard, paddingVertical: 9, paddingHorizontal: 16, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.ink },
  announceText: { fontFamily: fonts.sans, fontSize: 13, color: colors.ink, textAlign: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: colors.cream },
  brand: { fontFamily: fonts.serif, fontSize: 28, color: colors.ink, flexShrink: 1, marginRight: 12 },
  navRow: { paddingHorizontal: 20, paddingBottom: 12, backgroundColor: colors.cream },
});