import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { Shadows } from '@/constants/Colors';

export default function AdminDashboard() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { profile } = useAuth();

  const AdminCard = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    color = colors.primary 
  }: {
    icon: keyof typeof MaterialIcons.glyphMap;
    title: string;
    subtitle: string;
    onPress: () => void;
    color?: string;
  }) => (
    <TouchableOpacity
      style={[
        styles.adminCard,
        { backgroundColor: colors.cardBackground, borderColor: colors.border },
        Shadows.small
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: color }]}>
        <MaterialIcons name={icon} size={32} color={colors.background} />
      </View>
      <View style={styles.cardContent}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
      </View>
      <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
    </TouchableOpacity>
  );

  const QuickAddButton = ({
    icon,
    title,
    onPress,
    color
  }: {
    icon: keyof typeof MaterialIcons.glyphMap;
    title: string;
    onPress: () => void;
    color: string;
  }) => (
    <TouchableOpacity
      style={[
        styles.quickAddButton,
        { backgroundColor: color },
        Shadows.medium
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <MaterialIcons name={icon} size={28} color={colors.background} />
      <Text style={[styles.quickAddText, { color: colors.background }]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Admin Dashboard
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Welcome, {profile?.display_name}
          </Text>
        </View>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Quick Actions
        </Text>
        
        <View style={styles.quickAddContainer}>
          <QuickAddButton
            icon="add-business"
            title="Add Department"
            onPress={() => router.push('/admin/add-department')}
            color={colors.primary}
          />
          
          <QuickAddButton
            icon="person-add"
            title="Add Doctor"
            onPress={() => router.push('/admin/add-doctor')}
            color={colors.success}
          />
          
          <QuickAddButton
            icon="note-add"
            title="Add Report"
            onPress={() => router.push('/admin/add-report')}
            color={colors.warning}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Management Tools
        </Text>

        <AdminCard
          icon="domain"
          title="Manage Departments"
          subtitle="View, edit, and organize hospital departments"
          onPress={() => router.push('/admin/departments')}
          color={colors.primary}
        />

        <AdminCard
          icon="medical-services"
          title="Manage Doctors"
          subtitle="View all doctors (available & unavailable), schedules, and manage availability"
          onPress={() => router.push('/admin/doctors')}
          color={colors.success}
        />

        <AdminCard
          icon="description"
          title="Manage Reports"
          subtitle="View and manage patient medical reports"
          onPress={() => router.push('/admin/reports')}
          color={colors.warning}
        />

        <AdminCard
          icon="settings"
          title="System Settings"
          subtitle="Configure app settings and preferences"
          onPress={() => router.push('/admin/settings')}
          color={colors.info}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    marginTop: 8,
  },
  quickAddContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  quickAddButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderRadius: 16,
    minHeight: 100,
    justifyContent: 'center',
  },
  quickAddText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  adminCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
  },
});