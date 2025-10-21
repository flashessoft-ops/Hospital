import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { Doctor } from '@/services/types';
import { Shadows } from '@/constants/Colors';

interface DoctorCardProps {
  doctor: Doctor;
  onPress: () => void;
}

export default function DoctorCard({ doctor, onPress }: DoctorCardProps) {
  const { colors } = useTheme();
  const { language, t } = useLanguage();

  const doctorName = language === 'arabic' ? doctor.name_ar : doctor.name_en;
  const specialization = language === 'arabic' ? doctor.specialization_ar : doctor.specialization_en;

  const getAvailabilityStatus = () => {
    const today = new Date().getDay();
    const currentTime = new Date().toTimeString().slice(0, 5);
    
    const hasLeaveToday = doctor.leaves?.some(leave => {
      const startDate = new Date(leave.start_date);
      const endDate = new Date(leave.end_date);
      const today = new Date();
      return today >= startDate && today <= endDate && leave.is_approved;
    });

    if (hasLeaveToday) {
      return { status: 'onLeave', color: colors.warning };
    }

    const todaySchedule = doctor.schedules?.find(schedule => 
      schedule.day_of_week === today && schedule.is_active
    );

    if (!todaySchedule) {
      return { status: 'unavailable', color: colors.statusOffline };
    }

    const startTime = todaySchedule.start_time.slice(0, 5);
    const endTime = todaySchedule.end_time.slice(0, 5);

    if (currentTime >= startTime && currentTime <= endTime) {
      return { status: 'available', color: colors.statusOnline };
    }

    return { status: 'unavailable', color: colors.statusOffline };
  };

  const availability = getAvailabilityStatus();

  return (
    <TouchableOpacity
      style={[
        styles.container, 
        { 
          backgroundColor: colors.cardBackground,
          borderColor: colors.border 
        },
        Shadows.small
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        {doctor.photo_url ? (
          <Image
            source={{ uri: doctor.photo_url }}
            style={styles.doctorImage}
            contentFit="cover"
          />
        ) : (
          <View style={[styles.placeholderImage, { backgroundColor: colors.surfaceVariant }]}>
            <MaterialIcons name="person" size={32} color={colors.textMuted} />
          </View>
        )}
        <View style={[styles.statusIndicator, { backgroundColor: availability.color }]} />
      </View>

      <View style={styles.content}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {`Dr. ${doctorName}`}
        </Text>
        <Text style={[styles.specialization, { color: colors.textSecondary }]} numberOfLines={1}>
          {specialization}
        </Text>
        {doctor.experience_years && (
          <Text style={[styles.experience, { color: colors.textMuted }]}>
            {`${doctor.experience_years} ${t('years')} ${t('experience')}`}
          </Text>
        )}
        <View style={styles.statusContainer}>
          <MaterialIcons 
            name="circle" 
            size={8} 
            color={availability.color} 
            style={styles.statusIcon}
          />
          <Text style={[styles.statusText, { color: availability.color }]}>
            {t(availability.status)}
          </Text>
        </View>
      </View>

      <MaterialIcons name="chevron-right" size={20} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  imageContainer: {
    position: 'relative',
    marginRight: 16,
  },
  doctorImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  placeholderImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: 'white',
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  specialization: {
    fontSize: 14,
    marginBottom: 2,
  },
  experience: {
    fontSize: 12,
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    marginRight: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
});