import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import { refreshWidgetData, getStoredConnectionId } from './widgetData';
import { supabase } from './supabase';

export const WIDGET_REFRESH_TASK = 'tether-widget-refresh';

TaskManager.defineTask(WIDGET_REFRESH_TASK, async () => {
  try {
    const connectionId = getStoredConnectionId();
    if (!connectionId) return BackgroundFetch.BackgroundFetchResult.NoData;

    const { data: session } = await supabase.auth.getSession();
    if (!session.session?.user?.id) return BackgroundFetch.BackgroundFetchResult.NoData;

    await refreshWidgetData(connectionId, session.session.user.id);
    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch {
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export async function registerBackgroundFetch(): Promise<void> {
  const status = await BackgroundFetch.getStatusAsync();
  if (
    status === BackgroundFetch.BackgroundFetchStatus.Restricted ||
    status === BackgroundFetch.BackgroundFetchStatus.Denied
  ) {
    return;
  }

  const isRegistered = await TaskManager.isTaskRegisteredAsync(WIDGET_REFRESH_TASK);
  if (!isRegistered) {
    await BackgroundFetch.registerTaskAsync(WIDGET_REFRESH_TASK, {
      minimumInterval: 15 * 60, // 15 minutes
      stopOnTerminate: false,
      startOnBoot: true,
    });
  }
}

export async function unregisterBackgroundFetch(): Promise<void> {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(WIDGET_REFRESH_TASK);
  if (isRegistered) {
    await BackgroundFetch.unregisterTaskAsync(WIDGET_REFRESH_TASK);
  }
}
