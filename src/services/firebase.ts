import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { Platform } from 'react-native';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

/** True once the .env values are filled in. Until then the app runs in "guest preview" mode. */
export const isFirebaseConfigured = Boolean(config.apiKey && config.projectId && config.appId);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApp() : initializeApp(config);
  if (Platform.OS === 'web') {
    auth = getAuth(app);
  } else {
    // On phones, remember the sign-in in local storage so the app opens signed in, even with no internet.
    try {
      const rn = require('firebase/auth');
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      auth = rn.initializeAuth(app, { persistence: rn.getReactNativePersistence(AsyncStorage) });
    } catch {
      auth = getAuth(app);
    }
  }
  db = getFirestore(app);
}

export { app, auth, db };