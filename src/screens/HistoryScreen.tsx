import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { format } from 'date-fns';
import { useRunStore } from '../store/useRunStore';

function metersToKm(m: number) {
  return m / 1000;
}

export default function HistoryScreen() {
  const runs = useRunStore((s) => s.runs);

  return (
    <View style={styles.container}>
      <FlatList
        data={runs}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{format(item.startedAt, 'PPpp')}</Text>
            <Text style={styles.subtle}>Distance: {metersToKm(item.distanceMeters).toFixed(2)} km</Text>
            <Text style={styles.subtle}>Duration: {(item.durationMs / 1000 / 60).toFixed(1)} min</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.subtle}>No runs yet. Start your first run!</Text>}
        contentContainerStyle={{ paddingVertical: 12 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: {
    backgroundColor: '#f6f8fa',
    padding: 16,
    borderRadius: 12,
  },
  title: { fontSize: 16, fontWeight: '600' },
  subtle: { color: '#6b7280', marginTop: 4 },
});


