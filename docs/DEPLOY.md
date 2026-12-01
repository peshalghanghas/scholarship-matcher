# Setup and deployment

## 1. Run it locally

```
cd scholarship-engine
npm install
npx expo start -c --web        # opens http://localhost:8081
```

Until Firebase is connected, the login page shows a "Try it as a guest" button. Guest visits are not recorded.

## 2. Turn on login and the user record (Firebase)

You need a Google account. The free tier is enough to start.

1. Go to https://console.firebase.google.com and create a project.
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable.**
3. **Build → Firestore Database → Create database** (production mode, any region).
4. **Firestore → Rules**: paste the contents of `firestore.rules` and publish. These rules let each user create one document holding only `name`, `email` and `createdAt`, and nothing else.
5. **Project settings (gear) → Your apps → Web (`</>`)**: register an app and copy the config values.
6. Copy `.env.example` to `.env` and fill in the six values. Restart `expo start`.
7. **Authentication → Settings → Authorized domains**: add your website's domain once you deploy.

### Where you see who has used the app

- **Authentication → Users**: every account, email and sign-up date.
- **Firestore → `users` collection**: each user's name, email and `createdAt`.

Nothing else is stored. Income, assets, background, GPA and results stay on the student's device and disappear when the app or tab closes.

### Be aware

- Logins use a hosted service (Firebase). The matching runs on the device, but signing in needs the internet. The on-screen privacy text says this accurately.
- Because you collect names and emails, add a short privacy policy page before opening to the public. Real users must be told what you keep.
- Consider enabling email verification and Firebase App Check to reduce fake sign-ups.

## 3. Load every U.S. college

1. Download the "Most Recent Institution-Level Data" CSV from https://collegescorecard.ed.gov/data/
2. `node scripts/build-colleges.js path/to/Most-Recent-Cohorts-Institution.csv`
3. This overwrites `src/data/colleges.json` (about 6,000 institutions). Restart the app.

The file ships with about 95 well-known colleges so the app works before you run this.

## 4. Check, build and publish the website

Run these in order. Stop and fix anything that fails.

```
npm install
npm run build:offline        # writes public/offline.html from src/data/offlineGuide.ts
npx tsc --noEmit             # type check
npm test                     # data and matching tests
npm run build:web            # creates the dist/ folder
npx firebase deploy --only hosting
```

First time only: `npm i -g firebase-tools`, `firebase login`, and make sure `firebase.json` points at `dist`.

Add the hosting domain to Firebase Authorized domains (step 2.7).

### Install as an app and offline use

The website is installable (a PWA). On a phone, open the site and choose "Add to Home Screen". On a computer, use the install icon in the browser address bar.

After the first visit, the app opens with no internet. The offline page (`public/offline.html`) explains the project, FAFSA steps and grant steps. To change that text, edit `src/data/offlineGuide.ts` and run `npm run build:offline` again. The same file feeds the in-app Offline guide screen, so they always match.

If you change the app and students still see the old version, bump the cache name in `public/sw.js` and deploy again.

### PDF download

The "download pdf" button on the results page saves a real PDF file. On the web it is built in the browser. On phones it is built on the device and opened through the share sheet. It works with no internet.

## 5. Phones

Sign-in now stays saved on phones (AsyncStorage persistence is set up in `src/services/firebase.ts`).

```
npm i -g eas-cli
eas login
eas build --platform android --profile preview     # installable .apk for testers
eas build --platform ios                            # needs an Apple Developer account ($99/yr)
```

`eas.json` already holds the Android APK profile. Native phone behavior has only been partly tested, so try the APK on a real phone before sharing it.

## 6. Data you still need to fill in

The app ships with 250 named federal, state, national and fellowship programs and 30 clearly-labeled sample school awards. It is not every award in the country. To grow it:

1. Add entries in `src/data/federalPrograms.ts`, `privatePrograms.ts` or `statePrograms.ts` using the helpers in `src/data/seed.ts` (`FD`, `PV`, `FL`, `ST`, `P`).
2. Verify the program on its official site before adding. Use only official sources: studentaid.gov, state agencies, school financial-aid pages.
3. Run `npm test` to check data integrity, then `npm run check:links` on your own computer (it needs internet) to find dead links.
4. A state with no entries is shown to students with a pointer to their state agency. Programs are currently included for every state and DC except New Hampshire.

Amounts, deadlines and rules change every year. Every program card tells the student to confirm on the official site before applying.