import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { buildInviteLink } from '@/lib/utils';
import { storeConnectionId, refreshWidgetData } from '@/lib/widgetData';
import type { RealtimeChannel } from '@supabase/supabase-js';

export interface Connection {
  id: string;
  token: string;
  status: 'pending' | 'active' | 'dissolved';
  user_a_id: string;
  user_b_id: string | null;
  created_at: string;
  token_expires_at: string;
}

export interface ConnectionMember {
  id: string;
  connection_id: string;
  user_id: string;
  display_name: string;
  streak_count: number;
  last_opened_at: string;
}

interface ConnectionState {
  connection: Connection | null;
  myMember: ConnectionMember | null;
  partnerMember: ConnectionMember | null;
  inviteLink: string | null;
  isLoading: boolean;
  error: string | null;
  realtimeChannel: RealtimeChannel | null;

  // Actions
  createConnection: () => Promise<void>;
  joinConnection: (token: string) => Promise<{ success: boolean; error?: string }>;
  loadConnection: (connectionId: string) => Promise<void>;
  renameConnection: (displayName: string) => Promise<void>;
  dissolveConnection: () => Promise<void>;
  subscribeToConnection: (connectionId: string) => void;
  unsubscribeFromConnection: () => void;
  updateLastOpened: () => Promise<void>;
  clearError: () => void;
}

export const useConnectionStore = create<ConnectionState>((set, get) => ({
  connection: null,
  myMember: null,
  partnerMember: null,
  inviteLink: null,
  isLoading: false,
  error: null,
  realtimeChannel: null,

  createConnection: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data: session } = await supabase.auth.getSession();
      const userId = session.session?.user?.id;
      if (!userId) throw new Error('Not authenticated');

      // Sign in anonymously if no session
      if (!session.session) {
        const { error: authError } = await supabase.auth.signInAnonymously();
        if (authError) throw authError;
      }

      const { data: connection, error } = await supabase
        .from('connections')
        .insert({ user_a_id: userId })
        .select()
        .single();

      if (error) throw error;

      // Create member row
      await supabase.from('connection_members').insert({
        connection_id: connection.id,
        user_id: userId,
        display_name: 'My Connection',
      });

      const inviteLink = buildInviteLink(connection.token);
      storeConnectionId(connection.id);

      set({
        connection,
        inviteLink,
        isLoading: false,
      });

      get().subscribeToConnection(connection.id);
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to create connection', isLoading: false });
    }
  },

  joinConnection: async (token: string) => {
    set({ isLoading: true, error: null });
    try {
      let session = (await supabase.auth.getSession()).data.session;

      if (!session) {
        const { data, error: authError } = await supabase.auth.signInAnonymously();
        if (authError) throw authError;
        session = data.session;
      }

      const userId = session?.user?.id;
      if (!userId) throw new Error('Failed to authenticate');

      // Look up connection by token
      const { data: connection, error: lookupError } = await supabase
        .from('connections')
        .select()
        .eq('token', token)
        .eq('status', 'pending')
        .single();

      if (lookupError || !connection) {
        return { success: false, error: 'Invite link is invalid or has expired.' };
      }

      if (connection.token_expires_at && new Date(connection.token_expires_at) < new Date()) {
        return { success: false, error: 'This invite link has expired.' };
      }

      if (connection.user_a_id === userId) {
        return { success: false, error: 'You cannot join your own invite.' };
      }

      // Join the connection
      const { error: updateError } = await supabase
        .from('connections')
        .update({ user_b_id: userId, status: 'active' })
        .eq('id', connection.id);

      if (updateError) throw updateError;

      // Create member row for joiner
      await supabase.from('connection_members').insert({
        connection_id: connection.id,
        user_id: userId,
        display_name: 'My Connection',
      });

      storeConnectionId(connection.id);
      await get().loadConnection(connection.id);
      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to join connection';
      set({ error: message, isLoading: false });
      return { success: false, error: message };
    }
  },

  loadConnection: async (connectionId: string) => {
    set({ isLoading: true, error: null });
    try {
      const { data: session } = await supabase.auth.getSession();
      const userId = session.session?.user?.id;
      if (!userId) throw new Error('Not authenticated');

      const { data: connection, error } = await supabase
        .from('connections')
        .select()
        .eq('id', connectionId)
        .single();

      if (error) throw error;

      const { data: members } = await supabase
        .from('connection_members')
        .select()
        .eq('connection_id', connectionId);

      const myMember = members?.find((m) => m.user_id === userId) ?? null;
      const partnerMember = members?.find((m) => m.user_id !== userId) ?? null;

      set({ connection, myMember, partnerMember, isLoading: false });
      get().subscribeToConnection(connectionId);
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to load connection', isLoading: false });
    }
  },

  renameConnection: async (displayName: string) => {
    const { myMember, connection } = get();
    if (!myMember || !connection) return;

    const { data: session } = await supabase.auth.getSession();
    const userId = session.session?.user?.id;
    if (!userId) return;

    const { error } = await supabase
      .from('connection_members')
      .update({ display_name: displayName })
      .eq('connection_id', connection.id)
      .eq('user_id', userId);

    if (error) {
      set({ error: 'Failed to rename connection. Please try again.' });
      return;
    }

    set({ myMember: { ...myMember, display_name: displayName } });

    // Refresh widget data with new name
    await refreshWidgetData(connection.id, userId);
  },

  dissolveConnection: async () => {
    const { connection, realtimeChannel } = get();
    if (!connection) return;

    if (realtimeChannel) {
      await supabase.removeChannel(realtimeChannel);
    }

    await supabase
      .from('connections')
      .update({ status: 'dissolved' })
      .eq('id', connection.id);

    set({ connection: null, myMember: null, partnerMember: null, realtimeChannel: null });
  },

  subscribeToConnection: (connectionId: string) => {
    const existing = get().realtimeChannel;
    if (existing) supabase.removeChannel(existing);

    const channel = supabase
      .channel(`connection:${connectionId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'connections', filter: `id=eq.${connectionId}` },
        (payload) => {
          if (payload.new) {
            set({ connection: payload.new as Connection });
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'connection_members', filter: `connection_id=eq.${connectionId}` },
        async () => {
          // Reload members on any member change
          const { data: sessionData } = await supabase.auth.getSession();
          const userId = sessionData.session?.user?.id;
          if (!userId) return; // Guard: can't identify self without session
          const { data: members } = await supabase
            .from('connection_members')
            .select()
            .eq('connection_id', connectionId);
          const myMember = members?.find((m) => m.user_id === userId) ?? null;
          const partnerMember = members?.find((m) => m.user_id !== userId) ?? null;
          set({ myMember, partnerMember });
        }
      )
      .subscribe();

    set({ realtimeChannel: channel });
  },

  unsubscribeFromConnection: () => {
    const { realtimeChannel } = get();
    if (realtimeChannel) {
      supabase.removeChannel(realtimeChannel);
      set({ realtimeChannel: null });
    }
  },

  updateLastOpened: async () => {
    const { connection, myMember } = get();
    if (!connection || !myMember) return;

    const { data: session } = await supabase.auth.getSession();
    const userId = session.session?.user?.id;
    if (!userId) return;

    const today = new Date().toISOString().split('T')[0];
    const lastOpened = myMember.last_opened_at.split('T')[0];

    let newStreak = myMember.streak_count;
    if (lastOpened !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      newStreak = lastOpened === yesterdayStr ? myMember.streak_count + 1 : 1;
    }

    await supabase
      .from('connection_members')
      .update({ last_opened_at: new Date().toISOString(), streak_count: newStreak })
      .eq('connection_id', connection.id)
      .eq('user_id', userId);

    await supabase
      .from('users')
      .update({ last_active_at: new Date().toISOString() })
      .eq('id', userId);

    set({ myMember: { ...myMember, last_opened_at: new Date().toISOString(), streak_count: newStreak } });
  },

  clearError: () => set({ error: null }),
}));
