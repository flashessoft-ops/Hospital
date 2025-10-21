import React from 'react';
import { Stack } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';

export default function AdminLayout() {
  const { profile, loading } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.loading, { color: colors.text }]}>Loading...</Text>
      </View>
    );
  }

  if (profile?.role !== 'admin') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.error, { color: colors.error }]}>
          Access Denied - Admin Only
        </Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="departments" />
      <Stack.Screen name="doctors" />
      <Stack.Screen name="reports" />
      <Stack.Screen name="add-department" />
      <Stack.Screen name="add-doctor" />
      <Stack.Screen name="add-report" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loading: {
    fontSize: 16,
  },
  error: {
    fontSize: 16,
    textAlign: 'center',
  },
});