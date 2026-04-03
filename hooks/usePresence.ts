import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { isOnline } from '@/lib/utils';

interface PresenceState {
  isPartnerOnline: boolean;
  presenceUsers: string[];
}

export function usePresence(connectionId: string | null, userId: string | null): PresenceState {
  const [presenceUsers, setPresenceUsers] = useState<string[]>([]);
  const [isPartnerOnline, setIsPartnerOnline] = useState(false);

  const trackPresence = useCallback(async () => {
    if (!connectionId || !userId) return;

    const channel = supabase.channel(`presence:${connectionId}`, {
      config: { presence: { key: userId } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<{ userId: string }>();
        const onlineUsers = Object.keys(state);
        setPresenceUsers(onlineUsers);
        // Partner is online if there's someone else in the channel
        setIsPartnerOnline(onlineUsers.some((id) => id !== userId));
      })
      .on('presence', { event: 'join' }, ({ key }) => {
        if (key !== userId) setIsPartnerOnline(true);
      })
      .on('presence', { event: 'leave' }, ({ key }) => {
        if (key !== userId) setIsPartnerOnline(false);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ userId, online_at: new Date().toISOString() });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [connectionId, userId]);

  useEffect(() => {
    const cleanup = trackPresence();
    return () => {
      cleanup.then((fn) => fn?.());
    };
  }, [trackPresence]);

  return { isPartnerOnline, presenceUsers };
}

export function usePartnerLastActive(partnerUserId: string | null): { lastActive: string | null } {
  const [lastActive, setLastActive] = useState<string | null>(null);

  useEffect(() => {
    if (!partnerUserId) return;

    supabase
      .from('users')
      .select('last_active_at')
      .eq('id', partnerUserId)
      .single()
      .then(({ data }) => {
        if (data) setLastActive(data.last_active_at);
      });
  }, [partnerUserId]);

  return { lastActive };
}
