import { Platform } from 'react-native';
import { MMKV } from 'react-native-mmkv';
import { supabase } from './supabase';
import { subscribeToChecklist, type ChecklistItem } from './firebase';

// Shared MMKV storage — must match App Group ID for iOS widget
const widgetStorage = new MMKV({ id: 'tether-widget' });

export interface WidgetData {
  connectionName: string;
  startDate: string;
  streakCount: number;
  partnerLastActive: string | null;
  checklistItems: Array<{ text: string; checked: boolean }>;
  lastUpdated: string;
}

export function readWidgetData(): WidgetData | null {
  const raw = widgetStorage.getString('widgetData');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WidgetData;
  } catch {
    return null;
  }
}

export async function refreshWidgetData(
  connectionId: string,
  userId: string
): Promise<void> {
  try {
    // Fetch connection member data (name, streak)
    const { data: member } = await supabase
      .from('connection_members')
      .select('display_name, streak_count, connection_id')
      .eq('connection_id', connectionId)
      .eq('user_id', userId)
      .single();

    // Fetch connection for start date
    const { data: connection } = await supabase
      .from('connections')
      .select('created_at, user_a_id, user_b_id')
      .eq('id', connectionId)
      .single();

    if (!member || !connection) return;

    // Get partner's last active time
    const partnerId =
      connection.user_a_id === userId
        ? connection.user_b_id
        : connection.user_a_id;

    let partnerLastActive: string | null = null;
    if (partnerId) {
      const { data: partner } = await supabase
        .from('users')
        .select('last_active_at')
        .eq('id', partnerId)
        .single();
      partnerLastActive = partner?.last_active_at ?? null;
    }

    // Fetch top checklist items (snapshot, not realtime for widget)
    const items: Array<{ text: string; checked: boolean }> = await new Promise((resolve) => {
      const timeout = setTimeout(() => {
        unsubscribe();
        resolve([]);
      }, 3000);

      const unsubscribe = subscribeToChecklist(connectionId, (checklistItems: ChecklistItem[]) => {
        clearTimeout(timeout);
        unsubscribe();
        resolve(
          checklistItems
            .filter((i) => !i.checked)
            .slice(0, 5)
            .map((i) => ({ text: i.text, checked: i.checked }))
        );
      });
    });

    const widgetData: WidgetData = {
      connectionName: member.display_name,
      startDate: connection.created_at,
      streakCount: member.streak_count,
      partnerLastActive,
      checklistItems: items,
      lastUpdated: new Date().toISOString(),
    };

    widgetStorage.set('widgetData', JSON.stringify(widgetData));

    // On iOS, trigger WidgetKit timeline reload
    if (Platform.OS === 'ios') {
      // NativeModules.TetherWidget?.reloadTimeline();
      // Uncomment when native iOS widget module is set up
    }
  } catch (error) {
    console.warn('Widget refresh failed:', error);
  }
}

export function getStoredConnectionId(): string | null {
  return widgetStorage.getString('connectionId') ?? null;
}

export function storeConnectionId(connectionId: string): void {
  widgetStorage.set('connectionId', connectionId);
}
