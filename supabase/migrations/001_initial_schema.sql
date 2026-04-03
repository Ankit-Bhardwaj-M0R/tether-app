-- ============================================
-- 001_initial_schema.sql — Tether App
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS
-- ============================================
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

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id)
  VALUES (NEW.id)
  ON CONFLICT (id) DO NOTHING;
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
  token UUID UNIQUE DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'dissolved')),
  user_a_id UUID NOT NULL REFERENCES public.users(id),
  user_b_id UUID REFERENCES public.users(id),
  token_expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '72 hours')
);

ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "connections: members can read"
  ON public.connections FOR SELECT
  USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

CREATE POLICY "connections: initiator can insert"
  ON public.connections FOR INSERT
  WITH CHECK (auth.uid() = user_a_id);

-- Joiner can claim a pending, unexpired connection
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

-- Public read for token lookup — only pending + unexpired
CREATE POLICY "connections: public token lookup"
  ON public.connections FOR SELECT
  USING (status = 'pending' AND token_expires_at > NOW());

-- ============================================
-- CONNECTION MEMBERS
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
-- NOTIFICATION LOG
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

-- ============================================
-- REALTIME
-- ============================================
ALTER TABLE public.connections REPLICA IDENTITY FULL;
ALTER TABLE public.connection_members REPLICA IDENTITY FULL;

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_connections_token ON public.connections(token) WHERE status = 'pending';
CREATE INDEX idx_members_user ON public.connection_members(user_id);
CREATE INDEX idx_members_connection ON public.connection_members(connection_id);
