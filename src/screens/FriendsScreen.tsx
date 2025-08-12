import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable } from 'react-native';
import { supabase } from '../lib/supabase';

export default function FriendsScreen() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const sendMagicLink = async () => {
    setStatus('Sending…');
    try {
      const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
      if (error) throw error;
      setStatus('Check your email for the sign-in link.');
    } catch (e: any) {
      setStatus(e.message ?? 'Failed to send link');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Friends</Text>
      <Text style={styles.text}>Connect with friends to share runs and cheer each other on.</Text>

      <View style={{ gap: 8, marginTop: 16 }}>
        <Text style={styles.label}>Sign in to sync your runs</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />
        <Pressable onPress={sendMagicLink} style={styles.button}>
          <Text style={styles.buttonText}>Send Magic Link</Text>
        </Pressable>
        {!!status && <Text style={styles.subtle}>{status}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 8 },
  title: { fontSize: 22, fontWeight: '700' },
  text: { color: '#374151' },
  label: { fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 12,
  },
  button: { backgroundColor: '#0a84ff', padding: 12, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
  subtle: { color: '#6b7280' },
});


