import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';

export default function LoadingScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();

  return (
    <LinearGradient
      colors={[colors.primary, colors.primaryDark]}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={[styles.logoContainer, { backgroundColor: colors.background }]}>
          <MaterialIcons name="local-hospital" size={80} color={colors.primary} />
        </View>
        
        <Text style={[styles.title, { color: colors.background }]}>
          Hospital Management System
        </Text>
        
        <Text style={[styles.subtitle, { color: colors.background }]}>
          Professional Healthcare Solutions
        </Text>
        
        <View style={styles.featuresContainer}>
          <View style={styles.featureItem}>
            <MaterialIcons name="medical-services" size={24} color={colors.background} />
            <Text style={[styles.featureText, { color: colors.background }]}>
              Medical Records
            </Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialIcons name="schedule" size={24} color={colors.background} />
            <Text style={[styles.featureText, { color: colors.background }]}>
              Doctor Schedules
            </Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialIcons name="people" size={24} color={colors.background} />
            <Text style={[styles.featureText, { color: colors.background }]}>
              Patient Management
            </Text>
          </View>
        </View>
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.background} />
          <Text style={[styles.loadingText, { color: colors.background }]}>
            Initializing System...
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.9,
    marginBottom: 32,
  },
  featuresContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  featureText: {
    fontSize: 16,
    marginLeft: 12,
    opacity: 0.9,
  },
  loadingContainer: {
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
    opacity: 0.8,
  },
});