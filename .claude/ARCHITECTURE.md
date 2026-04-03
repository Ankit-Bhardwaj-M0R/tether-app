# ARCHITECTURE.md — Tether App

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (Expo)                         │
│                                                             │
│   ┌──────────┐   ┌──────────┐   ┌────────────────────────┐  │
│   │  Screens │   │  Widget  │   │   Background Tasks   │  │
│   │ (Router) │   │ (Native) │   │  (Expo Task Manager) │  │
│   └──────┬───┘   └──────┬───┘   └────────────┬───────────┘  │
│          │              │                     │               │
│   ┌──────▼──────────────▼─────────────────────▼──────────┐  │
│   │                  State Layer                         │  │
│   │   Zustand stores   +   React Query cache             │  │
│   │   MMKV (widget-safe local storage)                   │  │
│   └──────────────┬───────────────────┬───────────────────┘  │
└──────────────────┼───────────────────┼───────────────────────┘
                   │                   │
           ────────▼────────   ────────▼────────
           │   SUPABASE    │   │   FIREBASE     │
           │               │   │                │
           │  PostgreSQL   │   │  Firestore     │
           │  Auth (JWT)   │   │  (checklists)  │
           │  Realtime     │   │                │
           │  Storage      │   └────────────────┘
           │  Edge Fns     │
           └───────────────┘
```

---

## Authentication Flow

1. User opens app → no session → `welcome.tsx`
2. User taps "Make a Connection" → anonymous auth via Supabase (`signInAnonymously`)
3. A `connection_token` (UUID) is generated and stored in `connections` table
4. User is shown a shareable link: `https://tether.app/invite/{token}`
5. User can upgrade to email auth later (optional for v1)

### Invite / Join Flow

```
User A (Initiator)                     User B (Joiner)
───────────────────                    ─────────────────
1. Auth anonymously
2. Create connection row
3. Generate token
4. Share link via SMS/WhatsApp  ───►   5. Click link
                                       6. App opens (deep link)
                                       7. Auth anonymously
                                       8. Join connection (token lookup)
                                       9. Both see "Connected!" state
10. Supabase Realtime notifies A ◄────
```

---

## Connection Data Model

A **Connection** is the core entity. It has exactly 2 participants.

```
connections
├── id (uuid, PK)
├── token (uuid, unique — used in invite link)
├── created_at
├── status: 'pending' | 'active' | 'dissolved'
├── user_a_id (FK → users)
└── user_b_id (FK → users, nullable until joined)

connection_members
├── connection_id (FK)
├── user_id (FK)
├── display_name (text) — what THIS user calls the connection
└── joined_at

users
├── id (uuid, PK — from Supabase Auth)
├── created_at
└── push_token (for notifications)
```

---

## Realtime Architecture

Supabase Realtime is used for:
- Connection status changes (`pending` → `active`)
- Presence (is the other person online right now?)
- Widget refresh triggers

Firebase Firestore is used for:
- Checklist items (CRUD + real-time sync)
- Chosen for generous free tier (50k reads/day, 20k writes/day)

### Realtime Subscription Pattern

```typescript
// In connectionStore.ts
const channel = supabase
  .channel(`connection:${connectionId}`)
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'connections',
    filter: `id=eq.${connectionId}`
  }, handleConnectionChange)
  .on('presence', { event: 'sync' }, handlePresenceSync)
  .subscribe()
```

---

## Deep Link Architecture

### URL Structure
- Universal Link: `https://tether.app/invite/{token}`
- App Scheme: `tether://invite/{token}`

### Handling
```
app/invite/[token].tsx  → Expo Router catches this route
  → validate token against Supabase
  → if valid + pending: join flow
  → if valid + active: "Already connected" screen
  → if invalid: "Link expired" screen
```

### Configuration in app.json
```json
{
  "expo": {
    "scheme": "tether",
    "intentFilters": [{
      "action": "VIEW",
      "data": [{ "scheme": "https", "host": "tether.app", "pathPrefix": "/invite" }],
      "category": ["BROWSABLE", "DEFAULT"]
    }]
  }
}
```

---

## Widget Architecture

Widgets are the hardest part of this app. Key constraints:

- **iOS**: Widgets run in a separate process. They cannot make network calls. Data must be written to an App Group shared container (UserDefaults). A background task refreshes the data.
- **Android**: Widgets are more flexible but still limited. Use `react-native-android-widget` for JS-defined widgets.

### Widget Data Flow

```
App (foreground) ───► MMKV (App Group) ───► Widget (reads)
      ▲
      │ Background fetch every 15min
      └── Supabase/Firebase ──────────────────►
```

### Widget Refresh Triggers
1. Foreground: on every app open
2. Background: `expo-task-manager` + `expo-background-fetch` (15 min interval)
3. Push notification: silent push → update MMKV → widget refresh

---

## Security

- **Row Level Security (RLS)** on all Supabase tables
- Users can only read/write their own connection data
- Tokens expire after 72 hours if unused
- Firestore rules: only connection members can read/write checklist

### RLS Example
```sql
-- Users can only see connections they belong to
CREATE POLICY "members only" ON connections
  FOR SELECT USING (
    auth.uid() = user_a_id OR auth.uid() = user_b_id
  );
```

---

## Free Tier Strategy

| Service | Free Tier Limit | Our Usage |
|---|---|---|
| Supabase | 500MB DB, 2GB bandwidth | Connection data (tiny) |
| Firebase Firestore | 1GB storage, 50k reads/day | Checklist items |
| Vercel | 100GB bandwidth | Invite link redirect page |
| Expo | Unlimited dev builds | Dev + preview builds |
| EAS Build | 30 builds/month | Production builds |
