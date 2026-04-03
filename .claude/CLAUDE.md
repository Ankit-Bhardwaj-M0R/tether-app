# CLAUDE.md — Tether App (v1)

## Project Overview

**Tether** is a React Native (Expo) app for intimate connections — couples, best friends, family. It lets two people create a shared "thread" via a simple link, set custom names for each other, and stay in sync through a live shared widget on their homescreens.

This document is the single source of truth for Claude when working on this codebase.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo (SDK 51+) |
| Navigation | Expo Router (file-based) |
| State | Zustand + React Query |
| Backend / Auth | Supabase (PostgreSQL + Realtime + Auth) |
| Secondary DB | Firebase Firestore (live checklist sync) |
| Widget | `react-native-android-widget` (Android) / WidgetKit via Expo Modules (iOS) |
| Link sharing | Expo `expo-sharing` + deep links via Expo Linking |
| Hosting | Supabase (backend) + Vercel (landing/link redirect page) |
| Push Notifs | Expo Notifications |
| Styling | NativeWind (Tailwind for RN) + custom design system |

---

## Folder Structure

```
tether/
├── .claude/                  ← you are here
│   ├── CLAUDE.md
│   ├── ARCHITECTURE.md
│   ├── FEATURES.md
│   ├── DATABASE.md
│   ├── UI_DESIGN.md
│   ├── WIDGET.md
│   └── ROADMAP.md
├── app/                      ← Expo Router pages
│   ├── (auth)/
│   │   ├── welcome.tsx
│   │   └── onboarding.tsx
│   ├── (tabs)/
│   │   ├── home.tsx
│   │   ├── connection.tsx
│   │   └── checklist.tsx
│   └── invite/[token].tsx    ← deep link handler
├── components/
│   ├── ui/                   ← base design system
│   ├── connection/
│   ├── checklist/
│   └── widget/
├── lib/
│   ├── supabase.ts
│   ├── firebase.ts
│   └── utils.ts
├── stores/
│   ├── connectionStore.ts
│   └── checklistStore.ts
├── widgets/
│   ├── TetherWidget.tsx      ← Android widget
│   └── ios/                  ← iOS WidgetKit module
├── hooks/
├── constants/
│   └── design.ts             ← colors, spacing, typography
└── supabase/
    └── migrations/
```

---

## Core Commands

```bash
# Start dev
npx expo start

# Run on Android
npx expo run:android

# Run on iOS
npx expo run:ios

# Database migrations
supabase db push

# Deploy edge functions
supabase functions deploy

# Build for production
eas build --platform all
```

---

## Environment Variables

Store in `.env.local` (never commit):

```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
EXPO_PUBLIC_APP_SCHEME=tether
EXPO_PUBLIC_DEEP_LINK_DOMAIN=https://tether.app
```

---

## Key Constraints for Claude

1. **Always use Expo-compatible libraries.** No bare native modules without expo-modules-core wrapping.
2. **Supabase Realtime** is the source of truth for connection status. Firebase Firestore handles the checklist (free tier generous).
3. **Widget data** must be stored locally (MMKV) and synced — widgets cannot make network calls directly on iOS.
4. **Deep links** follow the pattern: `tether://invite/{token}` and `https://tether.app/invite/{token}`.
5. **Both users can rename a connection** — names are stored per-user, not per-connection.
6. **All UI must follow the design system** in `constants/design.ts` and `UI_DESIGN.md`.
7. **TypeScript strict mode** is enabled. No `any` types.
8. **Every screen must have a loading state and an empty state.**

---

## Testing

- Unit: Jest + React Native Testing Library
- E2E: Maestro (preferred for RN)
- Run: `npx jest` / `maestro test flows/`

---

## Deployment Checklist (v1)

- [ ] Supabase project created, RLS policies set
- [ ] Firebase project created, Firestore rules set
- [ ] EAS project configured (`eas.json`)
- [ ] Deep link domain verified
- [ ] Widget registered in `app.json`
- [ ] Push notification permissions flow implemented
- [ ] App Store / Play Store metadata ready
