import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { format } from 'date-fns';

import { useRunStore } from '../store/useRunStore';
import { beginRunTrackingAsync, endRunTrackingAsync } from '../location/tasks';

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function metersToKm(m: number) {
  return m / 1000;
}

function paceMinPerKm(distanceMeters: number, durationMs: number): string {
  if (distanceMeters <= 0) return '–';
  const minutes = durationMs / 1000 / 60;
  const pace = minutes / metersToKm(distanceMeters);
  const mm = Math.floor(pace);
  const ss = Math.round((pace - mm) * 60);
  return `${mm}:${String(ss).padStart(2, '0')} /km`;
}

export default function RunScreen() {
  const { isRunning, currentRun, totalDistanceMeters, elapsedMs } = useRunStore();
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning) {
      interval = setInterval(() => {
        useRunStore.getState().tick();
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning]);

  const handleStart = async () => {
    setRequesting(true);
    try {
      await beginRunTrackingAsync();
    } finally {
      setRequesting(false);
    }
  };

  const handleStop = async () => {
    setRequesting(true);
    try {
      await endRunTrackingAsync();
    } finally {
      setRequesting(false);
    }
  };

  const pace = useMemo(() => paceMinPerKm(totalDistanceMeters, elapsedMs), [totalDistanceMeters, elapsedMs]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isRunning ? 'Running…' : 'Ready to Run'}</Text>
      <View style={styles.metricsRow}>
        <Metric label="Duration" value={formatDuration(elapsedMs)} />
        <Metric label="Distance" value={`${metersToKm(totalDistanceMeters).toFixed(2)} km`} />
        <Metric label="Pace" value={pace} />
      </View>

      <View style={styles.controls}>
        {!isRunning ? (
          <PrimaryButton title={requesting ? 'Starting…' : 'Start Run'} onPress={handleStart} disabled={requesting} />
        ) : (
          <PrimaryButton title={requesting ? 'Stopping…' : 'Stop Run'} onPress={handleStop} kind="danger" disabled={requesting} />
        )}
      </View>

      {currentRun && (
        <Text style={styles.subtle}>Started {format(currentRun.startedAt, 'PPpp')}</Text>
      )}
    </View>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function PrimaryButton({ title, onPress, disabled, kind = 'primary' }: { title: string; onPress: () => void; disabled?: boolean; kind?: 'primary' | 'danger' }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [
      styles.button,
      kind === 'danger' && styles.buttonDanger,
      pressed && { opacity: 0.9 },
      disabled && { opacity: 0.6 },
    ]}>
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  metric: {
    flex: 1,
    backgroundColor: '#f6f8fa',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  metricLabel: {
    marginTop: 4,
    fontSize: 12,
    color: '#6b7280',
  },
  controls: {
    marginTop: 12,
  },
  button: {
    backgroundColor: '#0a84ff',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDanger: {
    backgroundColor: '#ff3b30',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  subtle: {
    color: '#6b7280',
  },
});


