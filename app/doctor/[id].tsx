import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Share, Alert, Platform, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { databaseService } from '@/services/database';
import { Doctor } from '@/services/types';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { Shadows } from '@/constants/Colors';

export default function DoctorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const { profile } = useAuth();
  
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Web alert state
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    onOk?: () => void;
  }>({ visible: false, title: '', message: '' });

  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

  useEffect(() => {
    if (id) {
      loadDoctorData();
    }
  }, [id]);

  const loadDoctorData = async () => {
    if (!id) return;
    
    try {
      const foundDoctor = await databaseService.getDoctorById(id);
      setDoctor(foundDoctor);
    } catch (error) {
      console.error('Error loading doctor data:', error);
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (title: string, message: string, onOk?: () => void) => {
    if (Platform.OS === 'web') {
      setAlertConfig({ visible: true, title, message, onOk });
    } else {
      Alert.alert(title, message, onOk ? [{ text: 'OK', onPress: onOk }] : undefined);
    }
  };

  const handleShare = async () => {
    if (!doctor) return;
    
    const doctorName = language === 'arabic' ? doctor.name_ar : doctor.name_en;
    const specialization = language === 'arabic' ? doctor.specialization_ar : doctor.specialization_en;
    
    try {
      await Share.share({
        message: `Dr. ${doctorName}\n${specialization}\n${doctor.phone || ''}\n${doctor.email || ''}`,
        title: `Doctor Information - Dr. ${doctorName}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleEdit = () => {
    if (!doctor) return;
    router.push(`/admin/edit-doctor?id=${doctor.id}`);
  };

  const handleScheduleEdit = () => {
    if (!doctor) return;
    router.push(`/admin/edit-schedule?doctorId=${doctor.id}`);
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (!doctor) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.text }]}>Doctor not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const doctorName = language === 'arabic' ? doctor.name_ar : doctor.name_en;
  const specialization = language === 'arabic' ? doctor.specialization_ar : doctor.specialization_en;
  const education = language === 'arabic' ? doctor.education_ar : doctor.education_en;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <TouchableOpacity 
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.headerText} />
        </TouchableOpacity>
        
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>
          Dr. {doctorName}
        </Text>
        
        <View style={styles.headerActions}>
          {profile?.role === 'admin' && (
            <TouchableOpacity onPress={handleEdit} style={styles.headerButton}>
              <MaterialIcons name="edit" size={24} color={colors.primary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={handleShare} style={styles.headerButton}>
            <MaterialIcons name="share" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.profileCard, { backgroundColor: colors.cardBackground }, Shadows.small]}>
          <View style={styles.profileHeader}>
            {doctor.photo_url ? (
              <Image
                source={{ uri: doctor.photo_url }}
                style={styles.doctorImage}
                contentFit="cover"
              />
            ) : (
              <View style={[styles.placeholderImage, { backgroundColor: colors.surfaceVariant }]}>
                <MaterialIcons name="person" size={48} color={colors.textMuted} />
              </View>
            )}
            
            <View style={styles.profileInfo}>
              <Text style={[styles.doctorName, { color: colors.headerText }]}>
                Dr. {doctorName}
              </Text>
              <Text style={[styles.specialization, { color: colors.textSecondary }]}>
                {specialization}
              </Text>
              {doctor.experience_years && (
                <Text style={[styles.experience, { color: colors.textMuted }]}>
                  {doctor.experience_years} {t('years')} {t('experience')}
                </Text>
              )}
              <View style={[
                styles.statusBadge,
                { backgroundColor: doctor.is_available ? colors.success : colors.error }
              ]}>
                <Text style={[styles.statusText, { color: colors.background }]}>
                  {doctor.is_available ? 'Available' : 'Unavailable'}
                </Text>
              </View>
            </View>
          </View>
          
          {education && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.headerText }]}>
                {t('education')}
              </Text>
              <Text style={[styles.sectionContent, { color: colors.textSecondary }]}>
                {education}
              </Text>
            </View>
          )}
          
          {(doctor.phone || doctor.email) && (
            <View style={styles.contactSection}>
              <Text style={[styles.sectionTitle, { color: colors.headerText }]}>
                Contact Information
              </Text>
              {doctor.phone && (
                <View style={styles.contactItem}>
                  <MaterialIcons name="phone" size={20} color={colors.primary} />
                  <Text style={[styles.contactText, { color: colors.textSecondary }]}>
                    {doctor.phone}
                  </Text>
                </View>
              )}
              {doctor.email && (
                <View style={styles.contactItem}>
                  <MaterialIcons name="email" size={20} color={colors.primary} />
                  <Text style={[styles.contactText, { color: colors.textSecondary }]}>
                    {doctor.email}
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>

        <View style={[styles.scheduleCard, { backgroundColor: colors.cardBackground }, Shadows.small]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.headerText }]}>
              Weekly Schedule
            </Text>
            {profile?.role === 'admin' && (
              <TouchableOpacity 
                onPress={handleScheduleEdit}
                style={[styles.editButton, { backgroundColor: colors.primary }]}
              >
                <MaterialIcons name="edit" size={16} color={colors.background} />
                <Text style={[styles.editButtonText, { color: colors.background }]}>
                  Edit Schedule
                </Text>
              </TouchableOpacity>
            )}
          </View>
          
          {doctor.schedules && doctor.schedules.length > 0 ? (
            <View style={styles.scheduleGrid}>
              {dayNames.map((day, index) => {
                const daySchedule = doctor.schedules?.find(s => s.day_of_week === index && s.is_active);
                return (
                  <View key={day} style={[styles.scheduleDay, { borderColor: colors.border }]}>
                    <Text style={[styles.dayName, { color: colors.headerText }]}>
                      {t(day as any)}
                    </Text>
                    {daySchedule ? (
                      <View style={styles.timeSlot}>
                        <Text style={[styles.timeRange, { color: colors.textSecondary }]}>
                          {daySchedule.start_time.slice(0, 5)} - {daySchedule.end_time.slice(0, 5)}
                        </Text>
                        <View style={[styles.availableBadge, { backgroundColor: colors.success }]}>
                          <Text style={[styles.availableText, { color: colors.background }]}>
                            Available
                          </Text>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.timeSlot}>
                        <Text style={[styles.noSchedule, { color: colors.textMuted }]}>
                          Not Available
                        </Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={styles.noScheduleContainer}>
              <MaterialIcons name="schedule" size={48} color={colors.textMuted} />
              <Text style={[styles.noScheduleTitle, { color: colors.text }]}>
                No Schedule Available
              </Text>
              <Text style={[styles.noScheduleSubtitle, { color: colors.textMuted }]}>
                Doctor schedule has not been set up yet
              </Text>
              {profile?.role === 'admin' && (
                <TouchableOpacity 
                  onPress={handleScheduleEdit}
                  style={[styles.addScheduleButton, { backgroundColor: colors.primary }]}
                >
                  <MaterialIcons name="add" size={20} color={colors.background} />
                  <Text style={[styles.addScheduleText, { color: colors.background }]}>
                    Add Schedule
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {doctor.leaves && doctor.leaves.length > 0 && (
          <View style={[styles.leavesCard, { backgroundColor: colors.cardBackground }, Shadows.small]}>
            <Text style={[styles.cardTitle, { color: colors.headerText }]}>
              Upcoming Leaves
            </Text>
            
            {doctor.leaves.map((leave) => (
              <View key={leave.id} style={styles.leaveItem}>
                <View style={[styles.leaveTypeIcon, { backgroundColor: colors.warning }]}>
                  <MaterialIcons name="event-busy" size={16} color={colors.background} />
                </View>
                <View style={styles.leaveInfo}>
                  <Text style={[styles.leaveType, { color: colors.text }]}>
                    {leave.leave_type} Leave
                  </Text>
                  <Text style={[styles.leaveDates, { color: colors.textSecondary }]}>
                    {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                  </Text>
                  {leave.reason && (
                    <Text style={[styles.leaveReason, { color: colors.textMuted }]}>
                      {leave.reason}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Web Alert Modal */}
      {Platform.OS === 'web' && (
        <Modal visible={alertConfig.visible} transparent animationType="fade">
          <View style={styles.alertOverlay}>
            <View style={[styles.alertContainer, { backgroundColor: colors.cardBackground }]}>
              <Text style={[styles.alertTitle, { color: colors.text }]}>{alertConfig.title}</Text>
              <Text style={[styles.alertMessage, { color: colors.textSecondary }]}>{alertConfig.message}</Text>
              <TouchableOpacity 
                style={[styles.alertButton, { backgroundColor: colors.primary }]}
                onPress={() => {
                  alertConfig.onOk?.();
                  setAlertConfig(prev => ({ ...prev, visible: false }));
                }}
              >
                <Text style={[styles.alertButtonText, { color: colors.background }]}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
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
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  profileCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  profileHeader: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  doctorImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  placeholderImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  doctorName: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  specialization: {
    fontSize: 16,
    marginBottom: 4,
  },
  experience: {
    fontSize: 14,
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  sectionContent: {
    fontSize: 14,
    lineHeight: 20,
  },
  contactSection: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 16,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  contactText: {
    fontSize: 14,
    marginLeft: 12,
  },
  scheduleCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  editButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scheduleGrid: {
    gap: 12,
  },
  scheduleDay: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  dayName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  timeSlot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeRange: {
    fontSize: 14,
  },
  availableBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  availableText: {
    fontSize: 10,
    fontWeight: '600',
  },
  noSchedule: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  noScheduleContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  noScheduleTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 4,
  },
  noScheduleSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  addScheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  addScheduleText: {
    fontSize: 14,
    fontWeight: '600',
  },
  leavesCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  leaveItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  leaveTypeIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  leaveInfo: {
    flex: 1,
  },
  leaveType: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  leaveDates: {
    fontSize: 12,
    marginBottom: 2,
  },
  leaveReason: {
    fontSize: 12,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
  },
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertContainer: {
    padding: 20,
    borderRadius: 8,
    minWidth: 280,
    maxWidth: 320,
    margin: 20,
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  alertMessage: {
    fontSize: 16,
    marginBottom: 20,
    lineHeight: 22,
  },
  alertButton: {
    padding: 10,
    borderRadius: 4,
    alignItems: 'center',
  },
  alertButtonText: {
    fontWeight: 'bold',
  },
});