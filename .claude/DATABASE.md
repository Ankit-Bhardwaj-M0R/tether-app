# DATABASE.md — Tether App

## Overview

Tether uses two free databases:
- **Supabase (PostgreSQL)** — users, connections, presence, notifications
- **Firebase Firestore** — checklist items (real-time, generous free tier)

---

## Supabase Schema

### Full Migration (run in order)

```sql
-- ============================================
-- 001_initial_schema.sql
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS
-- ============================================
-- Note: Supabase Auth manages auth.users automatically.
-- This is our public profile table.

CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  push_token TEXT,
  last_active_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users: read own"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "users: update own"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- Auto-create user row on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ============================================
-- CONNECTIONS
-- ============================================

CREATE TABLE public.connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  token UUID UNIQUE DEFAULT uuid_generate_v4(),  -- invite token
  created_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'dissolved')),
  user_a_id UUID NOT NULL REFERENCES public.users(id),
  user_b_id UUID REFERENCES public.users(id),
  token_expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '72 hours')
);

ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;

-- Members can read their own connections
CREATE POLICY "connections: members can read"
  ON public.connections FOR SELECT
  USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

-- Initiator can insert
CREATE POLICY "connections: initiator can insert"
  ON public.connections FOR INSERT
  WITH CHECK (auth.uid() = user_a_id);

-- Allow joiner to update user_b_id (join flow)
CREATE POLICY "connections: joiner can update"
  ON public.connections FOR UPDATE
  USING (
    status = 'pending'
    AND user_b_id IS NULL
    AND token_expires_at > NOW()
  );

-- Members can dissolve
CREATE POLICY "connections: members can dissolve"
  ON public.connections FOR UPDATE
  USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

-- Public read of pending connection by token (for join flow)
CREATE POLICY "connections: public token lookup"
  ON public.connections FOR SELECT
  USING (status = 'pending' AND token_expires_at > NOW());


-- ============================================
-- CONNECTION MEMBERS (per-user metadata)
-- ============================================

CREATE TABLE public.connection_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  connection_id UUID NOT NULL REFERENCES public.connections(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'My Connection',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  streak_count INT DEFAULT 0,
  last_opened_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(connection_id, user_id)
);

ALTER TABLE public.connection_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "members: read own connection"
  ON public.connection_members FOR SELECT
  USING (
    auth.uid() = user_id
    OR auth.uid() IN (
      SELECT user_a_id FROM public.connections WHERE id = connection_id
      UNION
      SELECT user_b_id FROM public.connections WHERE id = connection_id
    )
  );

CREATE POLICY "members: update own"
  ON public.connection_members FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "members: insert own"
  ON public.connection_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);


-- ============================================
-- NOTIFICATION LOG (optional, for dedup)
-- ============================================

CREATE TABLE public.notification_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  connection_id UUID REFERENCES public.connections(id),
  sender_id UUID REFERENCES public.users(id),
  recipient_id UUID REFERENCES public.users(id),
  type TEXT NOT NULL,
  sent_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.notification_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "notif: members only"
  ON public.notification_log FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = recipient_id);
```

---

## Supabase Realtime Config

Enable Realtime on these tables in Supabase dashboard:
- `connections` (for join event)
- `connection_members` (for name changes, streak updates)
- `users` (for last_active_at / presence)

Or via SQL:
```sql
ALTER TABLE public.connections REPLICA IDENTITY FULL;
ALTER TABLE public.connection_members REPLICA IDENTITY FULL;
```

---

## Firebase Firestore Schema

### Collection Structure

```
checklists/
  {connectionId}/          ← document (one per connection)
    items/                 ← subcollection
      {itemId}/
        text: string
        checked: boolean
        checkedBy: string | null    (userId)
        createdBy: string           (userId)
        createdAt: Timestamp
        resetMode: 'daily' | 'weekly' | 'manual'
        order: number               (for drag reorder, v2)
```

### Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper: is caller a member of this connection?
    function isMember(connectionId) {
      return request.auth != null &&
        request.auth.uid in get(/databases/$(database)/documents/connections/$(connectionId)).data.members;
    }

    match /checklists/{connectionId} {
      allow read, write: if isMember(connectionId);

      match /items/{itemId} {
        allow read: if isMember(connectionId);
        allow create: if isMember(connectionId) &&
          request.resource.data.keys().hasAll(['text', 'checked', 'createdBy', 'createdAt', 'resetMode']);
        allow update: if isMember(connectionId);
        allow delete: if isMember(connectionId);
      }
    }

    // Mirror of connection members for Firestore auth checks
    match /connections/{connectionId} {
      allow read: if request.auth.uid in resource.data.members;
      allow write: if false; // Written by backend only (Supabase Edge Fn → Firebase Admin SDK)
    }
  }
}
```

### Sync: Supabase → Firebase

When a connection becomes `active`, a Supabase Edge Function writes:
```
/connections/{connectionId}
  members: [userId_a, userId_b]
  createdAt: Timestamp
```

This allows Firestore rules to authorize checklist access.

---

## Edge Functions

### `on-connection-joined`
Triggered by: Supabase Database Webhook on `connections` UPDATE where `status = 'active'`

Responsibilities:
1. Send push notification to user_a ("They connected!")
2. Write `connections/{id}` document to Firestore (for Firestore auth)
3. Create initial `connection_members` rows for both users

### `send-push-notification`
Called by: other edge functions or client (for pings)

Input:
```json
{ "recipientUserId": "uuid", "type": "item_checked", "payload": { "itemText": "..." } }
```

---

## Indexes

```sql
-- Fast token lookup for invite flow
CREATE INDEX idx_connections_token ON public.connections(token) WHERE status = 'pending';

-- Fast member lookup
CREATE INDEX idx_members_user ON public.connection_members(user_id);
CREATE INDEX idx_members_connection ON public.connection_members(connection_id);
```

---

## Backup Strategy (Free)

- Supabase: automatic daily backups (free tier: 7 days)
- Firestore: export to Firebase Storage weekly (free quota sufficient)
- Critical user data is tiny — both fit well within free tiers indefinitely for v1 scale
