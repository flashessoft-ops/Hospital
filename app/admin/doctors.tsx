
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { databaseService } from '@/services/database';
import { Doctor } from '@/services/types';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { Shadows } from '@/constants/Colors';

export default function AdminDoctorsScreen() {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const { profile } = useAuth();
  
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load all doctors including unavailable ones for admin
  const loadDoctors = useCallback(async () => {
    try {
      console.log('👨‍⚕️ Loading all doctors for admin...');
      const data = await databaseService.getAllDoctorsForAdmin();
      console.log('✅ Admin doctors loaded:', data.length, 'doctors');
      setDoctors(data);
      return data;
    } catch (error) {
      console.error('❌ Error loading doctors:', error);
      return [];
    }
  }, []);

  useEffect(() => {
    loadDoctors().finally(() => setLoading(false));
    
    // Listen for doctors changes
    databaseService.onDoctorsChange(loadDoctors);
    
    return () => {
      databaseService.offDoctorsChange(loadDoctors);
    };
  }, [loadDoctors]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      console.log('🔍 Admin doctors screen focused - refreshing data');
      loadDoctors();
    }, [loadDoctors])
  );

  const handleRefresh = async () => {
    if (refreshing) return;
    
    setRefreshing(true);
    try {
      console.log('🔄 Manual refresh triggered...');
      await loadDoctors();
      console.log('✅ Manual refresh completed');
    } catch (error) {
      console.error('❌ Error during refresh:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleDoctorPress = (doctor: Doctor) => {
    router.push(`/doctor/${doctor.id}`);
  };

  const handleEditDoctor = (doctor: Doctor) => {
    router.push(`/admin/edit-doctor?id=${doctor.id}`);
  };

  const handleEditSchedule = (doctor: Doctor) => {
    router.push(`/admin/edit-schedule?doctorId=${doctor.id}`);
  };

  const renderDoctor = ({ item }: { item: Doctor }) => {
    const doctorName = language === 'arabic' ? item.name_ar : item.name_en;
    const specialization = language === 'arabic' ? item.specialization_ar : item.specialization_en;
    const departmentName = item.department 
      ? (language === 'arabic' ? item.department.name_ar : item.department.name_en)
      : 'Unknown Department';

    return (
      <TouchableOpacity
        style={[
          styles.doctorCard,
          { 
            backgroundColor: colors.cardBackground,
            borderColor: item.is_available ? colors.border : colors.error,
            opacity: item.is_available ? 1 : 0.7
          },
          Shadows.small
        ]}
        onPress={() => handleDoctorPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.doctorHeader}>
          <View style={styles.doctorInfo}>
            <View style={[
              styles.avatarContainer, 
              { backgroundColor: item.is_available ? colors.primary : colors.textMuted }
            ]}>
              <MaterialIcons name="person" size={24} color={colors.background} />
            </View>
            
            <View style={styles.doctorDetails}>
              <Text style={[styles.doctorName, { color: colors.text }]}>
                Dr. {doctorName}
              </Text>
              <Text style={[styles.specialization, { color: colors.textSecondary }]}>
                {specialization}
              </Text>
              <Text style={[styles.department, { color: colors.textMuted }]}>
                {departmentName}
              </Text>
            </View>
          </View>

          <View style={styles.statusContainer}>
            <View style={[
              styles.statusBadge,
              { backgroundColor: item.is_available ? colors.success : colors.error }
            ]}>
              <MaterialIcons 
                name={item.is_available ? 'check-circle' : 'cancel'} 
                size={16} 
                color={colors.background} 
              />
              <Text style={[styles.statusText, { color: colors.background }]}>
                {item.is_available ? 'Available' : 'Unavailable'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.doctorActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
            onPress={() => handleEditDoctor(item)}
          >
            <MaterialIcons name="edit" size={16} color={colors.background} />
            <Text style={[styles.actionButtonText, { color: colors.background }]}>
              Edit Info
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.success }]}
            onPress={() => handleEditSchedule(item)}
          >
            <MaterialIcons name="schedule" size={16} color={colors.background} />
            <Text style={[styles.actionButtonText, { color: colors.background }]}>
              Schedule
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.info }]}
            onPress={() => handleDoctorPress(item)}
          >
            <MaterialIcons name="visibility" size={16} color={colors.background} />
            <Text style={[styles.actionButtonText, { color: colors.background }]}>
              View
            </Text>
          </TouchableOpacity>
        </View>

        {item.experience_years && (
          <View style={styles.experienceContainer}>
            <MaterialIcons name="work" size={16} color={colors.textMuted} />
            <Text style={[styles.experienceText, { color: colors.textMuted }]}>
              {item.experience_years} years experience
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return <LoadingScreen />;
  }

  // Check admin access
  if (profile?.role !== 'admin') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.errorContainer}>
          <MaterialIcons name="admin-panel-settings" size={64} color={colors.textMuted} />
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            Admin Access Required
          </Text>
          <Text style={[styles.errorSubtitle, { color: colors.textSecondary }]}>
            This section is only available to administrators
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: colors.headerBackground, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.headerText} />
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>
            Manage Doctors
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.headerText, opacity: 0.8 }]}>
            {doctors.length} total doctors
          </Text>
        </View>

        <TouchableOpacity 
          onPress={() => router.push('/admin/add-doctor')}
          style={[styles.addButton, { backgroundColor: colors.background }]}
        >
          <MaterialIcons name="add" size={24} color={colors.headerBackground} />
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: colors.success }]}>
          <Text style={[styles.statNumber, { color: colors.background }]}>
            {doctors.filter(d => d.is_available).length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.background }]}>
            Available
          </Text>
        </View>
        
        <View style={[styles.statCard, { backgroundColor: colors.error }]}>
          <Text style={[styles.statNumber, { color: colors.background }]}>
            {doctors.filter(d => !d.is_available).length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.background }]}>
            Unavailable
          </Text>
        </View>
        
        <View style={[styles.statCard, { backgroundColor: colors.primary }]}>
          <Text style={[styles.statNumber, { color: colors.background }]}>
            {doctors.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.background }]}>
            Total
          </Text>
        </View>
      </View>

      {doctors.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="medical-services" size={64} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            No Doctors Found
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Start by adding doctors to the system
          </Text>
          
          <TouchableOpacity
            style={[styles.addDoctorButton, { backgroundColor: colors.primary }, Shadows.large]}
            onPress={() => router.push('/admin/add-doctor')}
          >
            <MaterialIcons name="add" size={28} color={colors.background} />
            <Text style={[styles.addDoctorText, { color: colors.background }]}>
              Add First Doctor
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={doctors}
          renderItem={renderDoctor}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.doctorsList}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerContent: {
    flex: 1,
    marginHorizontal: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  addDoctorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 28,
    gap: 12,
  },
  addDoctorText: {
    fontSize: 16,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  doctorsList: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  doctorCard: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 2,
  },
  doctorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  doctorInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  doctorDetails: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  specialization: {
    fontSize: 14,
    marginBottom: 2,
  },
  department: {
    fontSize: 12,
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  doctorActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  experienceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  experienceText: {
    fontSize: 12,
  },
});
