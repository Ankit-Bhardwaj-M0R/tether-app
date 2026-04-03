# ROADMAP.md — Tether App

## Version 1 (Current)

Target: **MVP — Launch-ready, all core flows working**

### Sprint 1 — Foundation
- [ ] Expo project scaffold with Expo Router
- [ ] Supabase project setup + schema migration
- [ ] Firebase project setup + Firestore rules
- [ ] Anonymous auth flow (Supabase)
- [ ] Design system (`constants/design.ts`, fonts loaded)
- [ ] Base component library (Button, Card, Sheet, Input)

### Sprint 2 — Connection Flow
- [ ] Welcome screen with "Make a Connection" button
- [ ] Invite link generation + Supabase insert
- [ ] Native share sheet integration
- [ ] Deep link handling (`app/invite/[token].tsx`)
- [ ] Join flow (token lookup, auth, update connection)
- [ ] Realtime subscription — auto-navigate on join
- [ ] "Connected!" celebration animation

### Sprint 3 — Connection Tab & Naming
- [ ] Connection tab UI (card, name, date, streak)
- [ ] Per-user custom naming (edit + save)
- [ ] Online presence indicator (Supabase Presence)
- [ ] Partner online breathing animation

### Sprint 4 — Checklist
- [ ] Firestore integration (read/write/delete)
- [ ] Checklist screen UI
- [ ] Real-time sync (`onSnapshot`)
- [ ] Optimistic UI for check/uncheck
- [ ] Daily reset logic (midnight cron via Supabase Edge Function)
- [ ] Add / delete items

### Sprint 5 — Widget
- [ ] Android widget (Small + Medium) via `react-native-android-widget`
- [ ] MMKV shared storage setup
- [ ] Background fetch for widget refresh
- [ ] iOS widget (basic, via shared UserDefaults)
- [ ] Widget onboarding screen (how to add widget)

### Sprint 6 — Notifications + Polish
- [ ] Expo Notifications setup + permission flow
- [ ] Push notification triggers (Supabase Edge Functions)
- [ ] Onboarding flow (3 steps)
- [ ] Empty states, loading states, error states for all screens
- [ ] Haptic feedback on key actions
- [ ] App icon + splash screen

### Sprint 7 — Testing + Launch
- [ ] End-to-end flow testing (Maestro)
- [ ] Performance audit (JS bundle, startup time)
- [ ] EAS Build setup (Android + iOS)
- [ ] App Store metadata + screenshots
- [ ] Play Store metadata + screenshots
- [ ] TestFlight beta (iOS)
- [ ] Internal testing track (Android)
- [ ] **LAUNCH** 🚀

---

## Version 2 (Post-Launch)

Timeline: 4–6 weeks after v1 launch

### Features
- [ ] **Mood Ring** — daily 5-emoji mood indicator on widget
- [ ] **Thinking of You Ping** — one-tap haptic buzz
- [ ] **Countdown Timer** — shared date countdown on widget
- [ ] **Photo Wall** — shared 3×3 photo grid
- [ ] **Widget Themes** — 5 visual presets
- [ ] **Email auth** — upgrade from anonymous (account persistence)
- [ ] **Multiple connections** — support more than one connection per user
- [ ] **Timezone display** — show partner's local time

### Tech
- [ ] Light mode support
- [ ] iPad layout
- [ ] Accessibility audit (screen reader, dynamic type)
- [ ] Offline mode (better local-first architecture)

---

## Version 3 (Growth)

Timeline: 3+ months post-launch

### Features
- [ ] **Voice Note Drop** — 10s disappearing voice notes
- [ ] **Memory Jar** — shared text memories
- [ ] **Shared Playlist** — Spotify integration
- [ ] **Connection Health Score** — gamified engagement meter
- [ ] **Web view** — view connection from browser (no app needed for partner)

### Monetization (if pursued)
- **Tether Plus** (one-time purchase, ~$4.99):
  - Unlimited widget themes
  - Photo wall
  - Voice notes
  - Memory jar
- Keep all core features free forever

---

## Known Constraints & Risks

| Risk | Mitigation |
|---|---|
| iOS widget complexity | Ship Android first, iOS widget as v1.5 |
| Supabase free tier (500MB) | ~10k connections fits easily in <10MB |
| Firebase free tier reads | Checklist has low read volume per user |
| Anonymous auth data loss | Warn users: "Back up with email to keep your connection" |
| App Store review (personal connection features) | Ensure no chat/messaging to avoid extra review scrutiny |
| Background fetch on iOS | Inform users widget may lag; silent push more reliable |
