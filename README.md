## Cashflow360

Cashflow360 is a secure multi-user SaaS expense tracker focused on Bangladesh users (BDT currency), built with Next.js + Firebase + PWA + 2D/3D analytics.

## Getting Started

1) Install dependencies:

```bash
npm install
```

2) Set up Firebase env:

```bash
cp .env.example .env.local
```

Fill `.env.local` with your Firebase web app keys.

3) Start development:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Implemented Features

- Email/password and Google login with Firebase Auth
- Per-user expense isolation (`users/{uid}/expenses`)
- Expense CRUD with validation and BDT totals
- 2D analytics (line, bar, pie) with Chart.js
- 3D dashboard visual with Three.js
- Offline-first local cache + queued sync using IndexedDB (Dexie)
- Theme toggle, responsive modern glassmorphism UI
- PWA manifest + service worker integration

## Security Setup (Required)

Deploy `firestore.rules`:

```rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Mobile Deployment

For Android release:

1. `npm run build`
2. Use Capacitor (`npx cap init`, `npx cap add android`, `npx cap sync`)
3. Build AAB/APK from Android Studio
4. Publish to Play Store

## Recommended Next Improvements

- Add budget limits + push notifications
- Add CSV/PDF exports
- Add edit flow and advanced filters
- Add unit/integration tests for auth and sync
