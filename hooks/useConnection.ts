import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useConnectionStore } from '@/stores/connectionStore';
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV({ id: 'tether-widget' });

export function useConnectionId(): string | null {
  return storage.getString('connectionId') ?? null;
}

export function useConnectionData(connectionId: string | null) {
  const { loadConnection, connection, myMember, partnerMember, isLoading, error } =
    useConnectionStore();

  useEffect(() => {
    if (connectionId && !connection) {
      loadConnection(connectionId);
    }
  }, [connectionId, connection, loadConnection]);

  return { connection, myMember, partnerMember, isLoading, error };
}

export function useAuthSession() {
  return useQuery({
    queryKey: ['auth-session'],
    queryFn: async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      return data.session;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useValidateInviteToken(token: string | null) {
  return useQuery({
    queryKey: ['invite-token', token],
    queryFn: async () => {
      if (!token) return null;

      const { data, error } = await supabase
        .from('connections')
        .select('id, status, token_expires_at, user_a_id')
        .eq('token', token)
        .single();

      if (error) return null;
      return data;
    },
    enabled: !!token,
    staleTime: 30 * 1000,
  });
}
