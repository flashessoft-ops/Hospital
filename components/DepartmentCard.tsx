import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { Department } from '@/services/types';
import { Shadows } from '@/constants/Colors';

interface DepartmentCardProps {
  department: Department;
  onPress: () => void;
}

const iconMap: Record<string, keyof typeof MaterialIcons.glyphMap> = {
  heart: 'favorite',
  brain: 'psychology',
  bone: 'accessibility',
  baby: 'child-care',
  face: 'face',
  'medical-services': 'medical-services',
};

export default function DepartmentCard({ department, onPress }: DepartmentCardProps) {
  const { colors } = useTheme();
  const { language } = useLanguage();

  const departmentName = language === 'arabic' ? department.name_ar : department.name_en;
  const departmentDesc = language === 'arabic' ? department.description_ar : department.description_en;
  const iconName = iconMap[department.icon || 'medical-services'] || 'medical-services';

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
      <View style={[styles.iconContainer, { backgroundColor: colors.surfaceVariant }]}>
        <MaterialIcons name={iconName} size={28} color={colors.primary} />
      </View>
      
      <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
        {departmentName}
      </Text>
      
      {departmentDesc && (
        <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
          {departmentDesc}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    margin: 8,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 140,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },
});