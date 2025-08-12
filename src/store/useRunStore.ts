import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { calculateHaversineDistanceMeters } from '../utils/geo';

export type Coordinate = {
  latitude: number;
  longitude: number;
  timestamp: number;
  altitude?: number | null;
};

export type Run = {
  id: string;
  startedAt: number;
  endedAt?: number;
  distanceMeters: number;
  durationMs: number;
  path: Coordinate[];
};

type RunStore = {
  isRunning: boolean;
  currentRun: Run | null;
  runs: Run[];
  totalDistanceMeters: number;
  elapsedMs: number;
  start: () => void;
  stop: () => void;
  addLocation: (coord: Coordinate) => void;
  tick: () => void;
};

export const useRunStore = create<RunStore>()(
  persist(
    (set, get) => ({
  isRunning: false,
  currentRun: null,
  runs: [],
  totalDistanceMeters: 0,
  elapsedMs: 0,
  start: () => {
    const now = Date.now();
    const run: Run = {
      id: `run_${now}`,
      startedAt: now,
      distanceMeters: 0,
      durationMs: 0,
      path: [],
    };
    set({ isRunning: true, currentRun: run, totalDistanceMeters: 0, elapsedMs: 0 });
  },
  stop: () => {
    const { currentRun, runs, totalDistanceMeters, elapsedMs } = get();
    if (!currentRun) return;
    const ended: Run = {
      ...currentRun,
      endedAt: Date.now(),
      distanceMeters: totalDistanceMeters,
      durationMs: elapsedMs,
    };
    set({ isRunning: false, currentRun: null, runs: [ended, ...runs] });
  },
  addLocation: (coord: Coordinate) => {
    const { isRunning, currentRun, totalDistanceMeters } = get();
    if (!isRunning || !currentRun) return;
    const path = currentRun.path;
    let delta = 0;
    if (path.length > 0) {
      const last = path[path.length - 1];
      delta = calculateHaversineDistanceMeters(last, coord);
    }
    const updated: Run = {
      ...currentRun,
      path: [...path, coord],
      distanceMeters: totalDistanceMeters + delta,
      durationMs: Date.now() - currentRun.startedAt,
    };
    set({ currentRun: updated, totalDistanceMeters: updated.distanceMeters, elapsedMs: updated.durationMs });
  },
  tick: () => {
    const { isRunning, currentRun } = get();
    if (!isRunning || !currentRun) return;
    const durationMs = Date.now() - currentRun.startedAt;
    set({ elapsedMs: durationMs, currentRun: { ...currentRun, durationMs } });
  },
    }),
    {
      name: 'run-club-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ runs: state.runs }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // Ensure we don't mark a run as in-progress after cold start
        state.isRunning = false;
        state.currentRun = null;
        state.totalDistanceMeters = 0;
        state.elapsedMs = 0;
      },
    }
  )
);


