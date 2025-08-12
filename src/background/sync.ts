import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import { supabase } from '../lib/supabase';
import { useRunStore } from '../store/useRunStore';

export const RUN_SYNC_TASK = 'RUN_SYNC_TASK';

TaskManager.defineTask(RUN_SYNC_TASK, async () => {
  try {
    const session = (await supabase.auth.getSession()).data.session;
    if (!session) {
      // Not signed in; skip sync
      return BackgroundFetch.BackgroundFetchResult.NoData;
    }

    const { runs, markRunSynced } = useRunStore.getState();
    const unsynced = runs.filter((r) => !r.syncedAt && r.endedAt);
    if (unsynced.length === 0) return BackgroundFetch.BackgroundFetchResult.NoData;

    // Upsert runs to Supabase 'runs' table
    const payload = unsynced.map((r) => ({
      id: r.id,
      started_at: new Date(r.startedAt).toISOString(),
      ended_at: r.endedAt ? new Date(r.endedAt).toISOString() : null,
      distance_meters: r.distanceMeters,
      duration_ms: r.durationMs,
      path: r.path,
    }));

    const { error } = await supabase.from('runs').upsert(payload, { onConflict: 'id' });
    if (error) throw error;

    const now = Date.now();
    for (const r of unsynced) markRunSynced(r.id, now);
    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch (e) {
    console.warn('RUN_SYNC_TASK error', e);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export async function registerRunSyncBackgroundFetchAsync() {
  try {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(RUN_SYNC_TASK);
    if (!isRegistered) {
      await BackgroundFetch.registerTaskAsync(RUN_SYNC_TASK, {
        minimumInterval: 15 * 60, // 15 minutes
        stopOnTerminate: false,
        startOnBoot: true,
      });
    }
  } catch (e) {
    console.warn('Failed to register background fetch', e);
  }
}


