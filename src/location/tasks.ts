import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import { useRunStore } from '../store/useRunStore';

export const RUN_TRACKING_TASK = 'RUN_TRACKING_TASK';

// Background task definition. This file is imported at app start to register the task.
TaskManager.defineTask(RUN_TRACKING_TASK, async ({ data, error }) => {
  if (error) {
    console.warn('Location task error:', error);
    return;
  }
  const { locations } = data as { locations: Location.LocationObject[] };
  if (!locations || locations.length === 0) return;

  const { addLocation } = useRunStore.getState();
  for (const loc of locations) {
    addLocation({
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      altitude: loc.coords.altitude ?? null,
      timestamp: loc.timestamp,
    });
  }
});

export async function beginRunTrackingAsync() {
  // Request permissions
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== 'granted') throw new Error('Foreground location permission not granted');
  const bg = await Location.requestBackgroundPermissionsAsync();
  if (bg.status !== 'granted') throw new Error('Background location permission not granted');

  // Start store run
  useRunStore.getState().start();

  const isRegistered = await TaskManager.isTaskRegisteredAsync(RUN_TRACKING_TASK);
  const hasStarted = await Location.hasStartedLocationUpdatesAsync(RUN_TRACKING_TASK);
  if (!isRegistered || !hasStarted) {
    await Location.startLocationUpdatesAsync(RUN_TRACKING_TASK, {
      accuracy: Location.Accuracy.BestForNavigation,
      timeInterval: 1000,
      distanceInterval: 5,
      showsBackgroundLocationIndicator: true,
      activityType: Location.ActivityType.Fitness,
      pausesUpdatesAutomatically: false,
      foregroundService: {
        notificationTitle: 'Run in progress',
        notificationBody: 'Tracking your workout',
      },
    });
  }
}

export async function endRunTrackingAsync() {
  const hasStarted = await Location.hasStartedLocationUpdatesAsync(RUN_TRACKING_TASK);
  if (hasStarted) {
    await Location.stopLocationUpdatesAsync(RUN_TRACKING_TASK);
  }
  useRunStore.getState().stop();
}


