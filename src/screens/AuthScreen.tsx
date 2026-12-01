import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { BrandLink, Button, Eyebrow, FadeIn, Field, GhostButton, ProgressBar, Rule, TextLink } from '../ui/components';
import { useHome } from '../services/home';
import { WIDE, colors, fonts, type } from '../ui/theme';
import { PASSWORD_RULES, passwordStrongEnough } from '../services/passwordRules';
import { friendlyAuthError, useAuth } from '../services/auth';
import { useOnline } from '../services/useOnline';

/** Live checklist plus a strength bar. */
function PasswordChecklist({ password }: { password: string }) {
  const met = PASSWORD_RULES.filter((r) => r.test(password)).length;
  const barColor = met <= 2 ? colors.danger : met < PASSWORD_RULES.length ? colors.mustard : colors.forest;
  return (
    <View style={{ marginTop: 12 }}>
      <ProgressBar value={met} max={PASSWORD_RULES.length} color={barColor} height={3} />
      <View style={{ marginTop: 8 }}>
        {PASSWORD_RULES.map((r) => {
          const ok = r.test(password);
          return (
            <Text key={r.label} style={[type.small, { color: ok ? colors.forest : colors.inkSoft, fontFamily: ok ? fonts.sansMedium : fonts.sans }]}>
              {ok ? '✓  ' : '–  '}{r.label}
            </Text>
          );
        })}
      </View>
    </View>
  );
}

export default function AuthScreen() {
  const { signIn, signUp, resetPassword, checkResetCode, finishReset, continueAsGuest, configured } = useAuth();
  const { width } = useWindowDimensions();
  const online = useOnline();
  const { requestHome } = useHome();
  const wide = width >= WIDE;
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [weakLogin, setWeakLogin] = useState(false);

  // Password-reset link (web): ?mode=resetPassword&oobCode=...
  const [resetCode, setResetCode] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  React.useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const code = q.get('oobCode');
    if (q.get('mode') === 'resetPassword' && code) {
      checkResetCode(code).then((em) => { setResetCode(code); setResetEmail(em); })
        .catch((e) => setError(friendlyAuthError(e)));
    }
  }, []);

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const doReset = async () => {
    setError('');
    if (!passwordStrongEnough(password)) return setError('Your password does not meet all the requirements below.');
    setBusy(true);
    try {
      await finishReset(resetCode, password);
      window.history.replaceState({}, '', window.location.pathname);
      setResetCode(''); setPassword(''); setShowPw(false); setMode('login');
      setInfo('Password changed. Log in with your new password.');
    } catch (e) { setError(friendlyAuthError(e)); } finally { setBusy(false); }
  };

  const submit = async () => {
    if (busy) return;
    setError('');
    setInfo('');
    setWeakLogin(false);
    if (mode === 'signup' && name.trim().length < 2) return setError('Please enter your name.');
    if (!validEmail) return setError('Please enter a valid email address.');
    if (mode === 'signup' && !passwordStrongEnough(password)) return setError('Your password does not meet all the requirements below.');
    if (mode === 'login' && !password) return setError('Please enter your password.');
    if (mode === 'login' && !passwordStrongEnough(password)) {
      setWeakLogin(true);
      return setError('This password is too weak for our current rules, so it can no longer be used.');
    }
    setBusy(true);
    try {
      if (mode === 'signup') await signUp(name, email, password);
      else await signIn(email, password);
    } catch (e) {
      setError(friendlyAuthError(e));
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    setError('');
    setWeakLogin(false);
    if (!validEmail) return setError('Type your email above first, then choose "Forgot password".');
    try {
      await resetPassword(email);
      setInfo('Password reset email sent. Check your inbox, and your spam folder.');
    } catch (e) {
      setError(friendlyAuthError(e));
    }
  };

  const switchTo = (m: 'login' | 'signup') => {
    setMode(m); setError(''); setInfo(''); setWeakLogin(false); setPassword(''); setShowPw(false);
  };

  const pwToggle = (
    <View style={{ marginTop: 8, alignSelf: 'flex-end' }}>
      <TextLink label={showPw ? 'Hide password' : 'Show password'} onPress={() => setShowPw(!showPw)} style={{ fontSize: 13 }} />
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={{ paddingHorizontal: 20, paddingVertical: wide ? 16 : 12, backgroundColor: colors.cream }}>
          <BrandLink onPress={() => { requestHome(); switchTo('signup'); }} style={!wide ? { fontSize: 22 } : undefined} />
        </View>
        <Rule />
        <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column', minHeight: wide ? 640 : undefined }}>
          {/* Left: the pitch */}
          <View style={[s.left, wide && { flex: 1, padding: 64 }]}>
            <FadeIn>
              <Eyebrow>Scholarship Matching Engine: A Rule-Based Approach</Eyebrow>
              <Text style={[wide ? type.display : type.displayMobile, { marginTop: 18 }]}>
                Senior Project
              </Text>
              <Text style={{ fontFamily: fonts.serifItalic, fontSize: 30, lineHeight: 34, color: colors.ink, marginTop: 14 }}>
                Peshal Ghanghas
              </Text>
              <Text style={[type.bodySoft, { marginTop: 24, maxWidth: 460 }]}>
                Scholarship Engine made for educational purposes only as a capstone project submission. Works locally, can be installed as an app, and still opens with no internet.
              </Text>
            </FadeIn>
          </View>

          {/* Right: the form */}
          <View style={[s.right, wide && { flex: 1, padding: 64 }]}>
            <FadeIn delay={120} style={s.formWrap}>
              <View style={s.card}>
                {resetCode ? (
                  <View>
                    <Text style={type.h2}>Set a new password.</Text>
                    <Text style={[type.small, { marginTop: 8 }]}>For {resetEmail}</Text>
                    <Field label="New password" value={password} onChangeText={setPassword} placeholder="Create a strong password" secureTextEntry={!showPw} onSubmit={doReset} />
                    {pwToggle}
                    <PasswordChecklist password={password} />
                    {error ? <Text style={s.error}>{error}</Text> : null}
                    <View style={{ marginTop: 22 }}>
                      {busy ? <ActivityIndicator color={colors.ink} /> : <Button label="save new password" onPress={doReset} />}
                    </View>
                  </View>
                ) : (
                  <View>
                    <View style={{ flexDirection: 'row', gap: 22 }}>
                      <TextLink label="Create account" onPress={() => switchTo('signup')}
                        style={{ textDecorationLine: mode === 'signup' ? 'underline' : 'none', fontFamily: mode === 'signup' ? fonts.sansSemi : fonts.sans }} />
                      <TextLink label="Log in" onPress={() => switchTo('login')}
                        style={{ textDecorationLine: mode === 'login' ? 'underline' : 'none', fontFamily: mode === 'login' ? fonts.sansSemi : fonts.sans }} />
                    </View>
                    <Text style={[type.h2, { marginTop: 18 }]}>{mode === 'signup' ? 'Start matching.' : 'Welcome back.'}</Text>
                    <Text style={[type.small, { marginTop: 6 }]}>
                      {mode === 'signup' ? 'Free. Takes under a minute.' : 'Log in to pick up where you left off.'}
                    </Text>

                    {mode === 'signup' ? <Field label="Your name" value={name} onChangeText={setName} placeholder="First and last name" autoCapitalize="words" /> : null}
                    <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
                    <Field label="Password" value={password} onChangeText={setPassword}
                      placeholder={mode === 'signup' ? 'Create a strong password' : 'Your password'}
                      secureTextEntry={!showPw} onSubmit={submit} />
                    {pwToggle}
                    {mode === 'signup' ? <PasswordChecklist password={password} /> : null}

                    {error ? <Text style={s.error}>{error}</Text> : null}
                    {weakLogin ? (
                      <View style={{ marginTop: 8 }}>
                        <TextLink label="Email me a link to set a new password" onPress={forgot} />
                      </View>
                    ) : null}
                    {info ? <Text style={s.info}>{info}</Text> : null}

                    <View style={{ marginTop: 22 }}>
                      {busy ? <ActivityIndicator color={colors.ink} /> : (
                        <Button label={mode === 'signup' ? 'create my account' : 'log in'} onPress={submit} disabled={!configured || !online} />
                      )}
                    </View>
                    {!online && configured ? (
                      <Text style={[type.small, { marginTop: 10, color: colors.danger }]}>
                        You are offline. Creating an account and logging in need the internet. You can still use everything else by starting as a guest below.
                      </Text>
                    ) : null}
                    {mode === 'login' && configured ? (
                      <View style={{ marginTop: 16 }}><TextLink label="Forgot password?" onPress={forgot} /></View>
                    ) : null}

                    <View style={s.guest}>
                      <Text style={type.label}>{online ? 'Just want to try it?' : 'No internet? No problem.'}</Text>
                      <Text style={[type.small, { marginTop: 4, color: colors.ink }]}>
                        {!configured
                          ? 'Accounts are not turned on yet (see docs/DEPLOY.md), so you can try the app as a guest. Guest visits are not recorded.'
                          : 'You do not need an account to use the app. As a guest, the matching, the application steps and the PDF all work, even with no internet. Guest visits are not recorded and nothing is saved.'}
                      </Text>
                      <View style={{ marginTop: 12 }}><GhostButton label="start as a guest" onPress={continueAsGuest} /></View>
                    </View>
                  </View>
                )}
              </View>

              <Text style={s.privacy}>
                We keep your name, email and the date you joined, so we know who has used Scholarship Matcher. Your GPA, income, assets, background and results
                are used on your device to find matches and are never saved or sent anywhere. This is a research based project for educational purposes, not hosted publicly.
              </Text>
            </FadeIn>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  left: { backgroundColor: colors.cream, paddingHorizontal: 24, paddingVertical: 40, justifyContent: 'center' },
  right: { backgroundColor: colors.forest, paddingHorizontal: 20, paddingVertical: 40, justifyContent: 'center' },
  formWrap: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  card: { backgroundColor: colors.cream, padding: 28 },
  error: { fontFamily: fonts.sansMedium, color: colors.danger, marginTop: 14, fontSize: 14 },
  info: { fontFamily: fonts.sansMedium, color: colors.forest, marginTop: 14, fontSize: 14 },
  guest: { marginTop: 24, padding: 16, backgroundColor: colors.mustard },
  privacy: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 20, color: '#d9e6dd', marginTop: 20 },
});