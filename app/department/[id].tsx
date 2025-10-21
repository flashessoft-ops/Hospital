import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { databaseService } from '@/services/database';
import { Doctor, Department } from '@/services/types';
import DoctorCard from '@/components/DoctorCard';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function DepartmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [department, setDepartment] = useState<Department | null>(null);
  const [loading, setLoading] = useState(true);

  // Load department data with callback
  const loadDepartmentData = useCallback(async () => {
    if (!id) return;
    
    try {
      console.log('🏥 Loading department data for:', id);
      const [departmentsData, doctorsData] = await Promise.all([
        databaseService.getDepartments(),
        databaseService.getDoctorsByDepartment(id)
      ]);
      
      const foundDepartment = departmentsData.find(d => d.id === id);
      setDepartment(foundDepartment || null);
      setDoctors(doctorsData);
      console.log('✅ Department data loaded:', foundDepartment?.name_en, doctorsData.length, 'doctors');
    } catch (error) {
      console.error('❌ Error loading department data:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDepartmentData();
    
    // Listen for doctors changes
    databaseService.onDoctorsChange(loadDepartmentData);
    
    return () => {
      databaseService.offDoctorsChange(loadDepartmentData);
    };
  }, [loadDepartmentData]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      console.log('🔍 Department screen focused - refreshing data');
      loadDepartmentData();
    }, [loadDepartmentData])
  );

  const handleDoctorPress = (doctor: Doctor) => {
    router.push(`/doctor/${doctor.id}`);
  };

  const renderDoctor = ({ item }: { item: Doctor }) => (
    <DoctorCard
      doctor={item}
      onPress={() => handleDoctorPress(item)}
    />
  );

  if (loading) {
    return <LoadingScreen />;
  }

  const departmentName = department 
    ? (language === 'arabic' ? department.name_ar : department.name_en)
    : 'Department';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: colors.headerBackground, borderBottomColor: colors.border }]}>
        <TouchableOpacity 
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.headerText} />
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>
            {departmentName}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.headerText, opacity: 0.8 }]}>
            {doctors.length} {t('doctors')}
          </Text>
        </View>
      </View>

      {doctors.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="medical-services" size={64} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {t('noDoctors')}
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            No doctors available in this department
          </Text>
        </View>
      ) : (
        <FlatList
          data={doctors}
          renderItem={renderDoctor}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.doctorsList}
          showsVerticalScrollIndicator={false}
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
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 2,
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
  },
  doctorsList: {
    paddingVertical: 16,
  },
});