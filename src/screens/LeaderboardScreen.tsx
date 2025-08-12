import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const sample = [
  { id: '1', name: 'You', distanceMeters: 12530 },
  { id: '2', name: 'Alex', distanceMeters: 10120 },
  { id: '3', name: 'Sam', distanceMeters: 9340 },
];

function metersToKm(m: number) {
  return m / 1000;
}

export default function LeaderboardScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Weekly Leaderboard</Text>
      <View style={{ gap: 8, marginTop: 12 }}>
        {sample.map((u, i) => (
          <View key={u.id} style={styles.row}>
            <Text style={styles.rank}>{i + 1}</Text>
            <Text style={styles.name}>{u.name}</Text>
            <Text style={styles.distance}>{metersToKm(u.distanceMeters).toFixed(2)} km</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: '700' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f6f8fa',
    padding: 12,
    borderRadius: 10,
  },
  rank: { width: 28, fontSize: 18, fontWeight: '700' },
  name: { flex: 1, fontSize: 16 },
  distance: { fontWeight: '600' },
});


