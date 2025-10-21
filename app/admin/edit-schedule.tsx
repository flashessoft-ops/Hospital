import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { databaseService } from '@/services/database';
import { Doctor, DoctorSchedule } from '@/services/types';
import { Shadows } from '@/constants/Colors';

interface TimeSlot {
  day: number;
  dayName: string;
  start_time: string;
  end_time: string;
  is_active: boolean;
  scheduleId?: string;
}

const timeOptions = [
  '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30',
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'
];

export default function EditScheduleScreen() {
  const { doctorId } = useLocalSearchParams<{ doctorId: string }>();
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showTimePicker, setShowTimePicker] = useState<{
    visible: boolean;
    dayIndex: number;
    timeType: 'start' | 'end';
  }>({ visible: false, dayIndex: -1, timeType: 'start' });

  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

  // Web alert state
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    onOk?: () => void;
  }>({ visible: false, title: '', message: '' });

  const showAlert = (title: string, message: string, callback?: () => void) => {
    if (Platform.OS === 'web') {
      setAlertConfig({ visible: true, title, message, onOk: callback });
    } else {
      Alert.alert(title, message, callback ? [{ text: 'OK', onPress: callback }] : undefined);
    }
  };

  useEffect(() => {
    if (doctorId) {
      loadDoctorData();
    }
  }, [doctorId]);

  const loadDoctorData = async () => {
    if (!doctorId) return;
    
    try {
      console.log('📅 Loading doctor schedule data:', doctorId);
      
      const doctorData = await databaseService.getDoctorById(doctorId);
      
      if (!doctorData) {
        showAlert('Error', 'Doctor not found');
        return;
      }
      
      setDoctor(doctorData);
      
      // Initialize time slots for all days
      const initialSlots: TimeSlot[] = dayNames.map((dayName, index) => {
        const existingSchedule = doctorData.schedules?.find(s => s.day_of_week === index && s.is_active);
        
        return {
          day: index,
          dayName,
          start_time: existingSchedule?.start_time || '09:00',
          end_time: existingSchedule?.end_time || '17:00',
          is_active: !!existingSchedule,
          scheduleId: existingSchedule?.id
        };
      });
      
      setTimeSlots(initialSlots);
    } catch (error) {
      console.error('❌ Error loading doctor data:', error);
      showAlert('Error', 'Failed to load doctor information');
    } finally {
      setInitialLoading(false);
    }
  };

  const toggleDayActive = (dayIndex: number) => {
    setTimeSlots(prev => prev.map((slot, index) => 
      index === dayIndex ? { ...slot, is_active: !slot.is_active } : slot
    ));
  };

  const openTimePicker = (dayIndex: number, timeType: 'start' | 'end') => {
    setShowTimePicker({ visible: true, dayIndex, timeType });
  };

  const selectTime = (time: string) => {
    const { dayIndex, timeType } = showTimePicker;
    
    setTimeSlots(prev => prev.map((slot, index) => {
      if (index === dayIndex) {
        const updatedSlot = { ...slot };
        if (timeType === 'start') {
          updatedSlot.start_time = time;
          // Auto-adjust end time if it's before start time
          if (updatedSlot.end_time <= time) {
            const startIndex = timeOptions.indexOf(time);
            const nextTimeIndex = Math.min(startIndex + 2, timeOptions.length - 1);
            updatedSlot.end_time = timeOptions[nextTimeIndex];
          }
        } else {
          updatedSlot.end_time = time;
        }
        return updatedSlot;
      }
      return slot;
    }));
    
    setShowTimePicker({ visible: false, dayIndex: -1, timeType: 'start' });
  };

  const handleSave = async () => {
    if (!doctorId) {
      showAlert('Error', 'Doctor ID not found');
      return;
    }

    setLoading(true);
    try {
      console.log('💾 Saving doctor schedule...');
      
      // Delete existing schedules first
      if (doctor?.schedules) {
        for (const schedule of doctor.schedules) {
          await databaseService.deleteDoctorSchedule(schedule.id);
        }
      }
      
      // Create new schedules for active days
      const activeSlots = timeSlots.filter(slot => slot.is_active);
      
      if (activeSlots.length > 0) {
        const scheduleData = activeSlots.map(slot => ({
          day_of_week: slot.day,
          start_time: slot.start_time,
          end_time: slot.end_time,
          is_active: true
        }));
        
        const result = await databaseService.createMultipleSchedules(doctorId, scheduleData);
        
        if (result.error) {
          showAlert('Error', 'Failed to save schedule');
          return;
        }
      }
      
      showAlert('Success', 'Doctor schedule updated successfully!', () => {
        router.back();
      });
    } catch (error: any) {
      console.error('❌ Error saving schedule:', error);
      showAlert('Error', error.message || 'Failed to save schedule');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.headerBackground }]} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: colors.text }]}>Loading schedule...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!doctor) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.headerBackground }]} edges={['top']}>
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.text }]}>Doctor not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const doctorName = language === 'arabic' ? doctor.name_ar : doctor.name_en;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.headerBackground }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: colors.headerBackground, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>
          Edit Schedule
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.doctorCard, { backgroundColor: colors.cardBackground }, Shadows.small]}>
          <View style={styles.doctorInfo}>
            <MaterialIcons name="person" size={24} color={colors.primary} />
            <View style={styles.doctorDetails}>
              <Text style={[styles.doctorName, { color: colors.headerText }]}>
                Dr. {doctorName}
              </Text>
              <Text style={[styles.doctorSpecialization, { color: colors.textSecondary }]}>
                {language === 'arabic' ? doctor.specialization_ar : doctor.specialization_en}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.scheduleCard, { backgroundColor: colors.cardBackground }, Shadows.small]}>
          <Text style={[styles.sectionTitle, { color: colors.headerText }]}>
            Weekly Schedule
          </Text>
          <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
            Set working hours for each day of the week
          </Text>

          {timeSlots.map((slot, index) => (
            <View key={slot.day} style={[styles.daySlot, { borderColor: colors.border }]}>
              <View style={styles.dayHeader}>
                <View style={styles.dayInfo}>
                  <TouchableOpacity
                    style={[
                      styles.dayToggle,
                      { 
                        backgroundColor: slot.is_active ? colors.primary : colors.surface,
                        borderColor: slot.is_active ? colors.primary : colors.border
                      }
                    ]}
                    onPress={() => toggleDayActive(index)}
                  >
                    {slot.is_active && (
                      <MaterialIcons name="check" size={16} color={colors.background} />
                    )}
                  </TouchableOpacity>
                  
                  <Text style={[
                    styles.dayName, 
                    { 
                      color: slot.is_active ? colors.headerText : colors.textMuted,
                      fontWeight: slot.is_active ? '600' : '400'
                    }
                  ]}>
                    {t(slot.dayName as any)}
                  </Text>
                </View>

                {slot.is_active && (
                  <View style={styles.timeControls}>
                    <TouchableOpacity
                      style={[styles.timeButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
                      onPress={() => openTimePicker(index, 'start')}
                    >
                      <Text style={[styles.timeText, { color: colors.text }]}>
                        {slot.start_time}
                      </Text>
                      <MaterialIcons name="access-time" size={16} color={colors.textMuted} />
                    </TouchableOpacity>
                    
                    <Text style={[styles.timeSeparator, { color: colors.textMuted }]}>to</Text>
                    
                    <TouchableOpacity
                      style={[styles.timeButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
                      onPress={() => openTimePicker(index, 'end')}
                    >
                      <Text style={[styles.timeText, { color: colors.text }]}>
                        {slot.end_time}
                      </Text>
                      <MaterialIcons name="access-time" size={16} color={colors.textMuted} />
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {slot.is_active && (
                <View style={styles.timeInfo}>
                  <MaterialIcons name="schedule" size={16} color={colors.success} />
                  <Text style={[styles.durationText, { color: colors.success }]}>
                    Available ({slot.start_time} - {slot.end_time})
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={[styles.infoCard, { backgroundColor: colors.surfaceVariant }]}>
          <MaterialIcons name="info" size={20} color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.text }]}>
            Toggle days on/off and set specific working hours for each active day
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.cancelButton, { borderColor: colors.border }]}
            onPress={() => router.back()}
          >
            <Text style={[styles.cancelButtonText, { color: colors.text }]}>
              Cancel
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.saveButton,
              { backgroundColor: colors.primary },
              loading && styles.disabledButton
            ]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={[styles.saveButtonText, { color: colors.background }]}>
              {loading ? 'Saving...' : 'Save Schedule'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Time Picker Modal */}
      <Modal
        visible={showTimePicker.visible}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTimePicker({ visible: false, dayIndex: -1, timeType: 'start' })}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.timePickerContainer, { backgroundColor: colors.cardBackground }, Shadows.large]}>
            <View style={styles.timePickerHeader}>
              <Text style={[styles.timePickerTitle, { color: colors.headerText }]}>
                Select {showTimePicker.timeType === 'start' ? 'Start' : 'End'} Time
              </Text>
              <TouchableOpacity
                onPress={() => setShowTimePicker({ visible: false, dayIndex: -1, timeType: 'start' })}
              >
                <MaterialIcons name="close" size={24} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.timeOptions} showsVerticalScrollIndicator={false}>
              {timeOptions.map((time) => (
                <TouchableOpacity
                  key={time}
                  style={[
                    styles.timeOption,
                    { 
                      backgroundColor: colors.surface,
                      borderColor: colors.border
                    }
                  ]}
                  onPress={() => selectTime(time)}
                >
                  <Text style={[styles.timeOptionText, { color: colors.text }]}>
                    {time}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
  },
  doctorCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  doctorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorDetails: {
    marginLeft: 12,
    flex: 1,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  doctorSpecialization: {
    fontSize: 14,
  },
  scheduleCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  daySlot: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayToggle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  dayName: {
    fontSize: 16,
  },
  timeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  timeSeparator: {
    fontSize: 12,
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 6,
  },
  durationText: {
    fontSize: 12,
    fontWeight: '500',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  saveButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  timePickerContainer: {
    width: '100%',
    maxWidth: 350,
    maxHeight: 500,
    borderRadius: 16,
    overflow: 'hidden',
  },
  timePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  timePickerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  timeOptions: {
    maxHeight: 400,
  },
  timeOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  timeOptionText: {
    fontSize: 16,
    textAlign: 'center',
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