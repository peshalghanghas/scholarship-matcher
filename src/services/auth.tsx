import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  confirmPasswordReset,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
  verifyPasswordResetCode,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';

export interface AppUser {
  uid: string;
  name: string;
  email: string;
  guest: boolean;
}

interface AuthCtx {
  user: AppUser | null;
  loading: boolean;
  configured: boolean;
  signUp(name: string, email: string, password: string): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  resetPassword(email: string): Promise<void>;
  checkResetCode(code: string): Promise<string>;
  finishReset(code: string, newPassword: string): Promise<void>;
  continueAsGuest(): void;
  signOut(): Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export const useAuth = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
};

/** Turn Firebase error codes into plain language. */
export function friendlyAuthError(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/email-already-in-use': return 'That email already has an account. Try logging in instead.';
    case 'auth/invalid-email': return 'That email address does not look right.';
    case 'auth/weak-password': return 'Choose a password with all the password requirements.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential': return 'Email or password is incorrect.';
    case 'auth/expired-action-code':
    case 'auth/invalid-action-code': return 'This reset link has expired or was already used. Request a new one.';
    case 'auth/too-many-requests': return 'Too many attempts. Wait a minute and try again.';
    case 'auth/network-request-failed': return 'Network problem. Check your connection and try again.';
    default: return 'Something went wrong. Please try again.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);

  useEffect(() => {
    if (!auth) return;
    // If the saved sign-in cannot be read quickly (for example, with no internet), show the start screen
    // so the student can still continue as a guest.
    const timer = setTimeout(() => setLoading(false), 3000);
    const stop = onAuthStateChanged(auth, (u) => {
      clearTimeout(timer);
      // A guest who is already inside the app stays a guest when the check finishes late.
      setUser((prev) => (u ? { uid: u.uid, name: u.displayName || 'Student', email: u.email || '', guest: false } : prev?.guest ? prev : null));
      setLoading(false);
    });
    return () => { clearTimeout(timer); stop(); };
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({
      user,
      loading,
      configured: isFirebaseConfigured,
      async signUp(name, email, password) {
        if (!auth || !db) throw new Error('not-configured');
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: name.trim() });
        // The ONLY thing stored about a user: who they are and when they joined.
        await setDoc(doc(db, 'users', cred.user.uid), {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          createdAt: serverTimestamp(),
        });
        setUser({ uid: cred.user.uid, name: name.trim(), email: email.trim(), guest: false });
      },
      async signIn(email, password) {
        if (!auth) throw new Error('not-configured');
        await signInWithEmailAndPassword(auth, email.trim(), password);
      },
      async resetPassword(email) {
        if (!auth) throw new Error('not-configured');
        await sendPasswordResetEmail(auth, email.trim());
      },
      async checkResetCode(code) {
        if (!auth) throw new Error('not-configured');
        return verifyPasswordResetCode(auth, code);
      },
      async finishReset(code, newPassword) {
        if (!auth) throw new Error('not-configured');
        await confirmPasswordReset(auth, code, newPassword);
      },
      continueAsGuest() {
        setUser({ uid: 'guest', name: 'Guest', email: '', guest: true });
      },
      async signOut() {
        setUser(null);
        if (auth) { try { await fbSignOut(auth); } catch { /* offline: the local sign-out still applies */ } }
      },
    }),
    [user, loading],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}