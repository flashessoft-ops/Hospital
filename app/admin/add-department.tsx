import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { databaseService } from '@/services/database';
import { Shadows } from '@/constants/Colors';

const departmentIcons = [
  { key: 'heart', name: 'Cardiology', icon: 'favorite' },
  { key: 'brain', name: 'Neurology', icon: 'psychology' },
  { key: 'bone', name: 'Orthopedics', icon: 'accessibility' },
  { key: 'baby', name: 'Pediatrics', icon: 'child-care' },
  { key: 'face', name: 'Dermatology', icon: 'face' },
  { key: 'medical-services', name: 'General', icon: 'medical-services' },
];

export default function AddDepartmentScreen() {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  
  const [formData, setFormData] = useState({
    name_en: '',
    name_ar: '',
    description_en: '',
    description_ar: '',
    icon: 'medical-services'
  });
  const [loading, setLoading] = useState(false);

  const showAlert = (title: string, message: string, callback?: () => void) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
      callback?.();
    } else {
      Alert.alert(title, message, callback ? [{ text: 'OK', onPress: callback }] : undefined);
    }
  };

  const resetForm = () => {
    setFormData({
      name_en: '',
      name_ar: '',
      description_en: '',
      description_ar: '',
      icon: 'medical-services'
    });
  };

  const handleSubmit = async () => {
    if (!formData.name_en || !formData.name_ar) {
      showAlert('Error', 'Please fill in both English and Arabic names');
      return;
    }

    setLoading(true);
    try {
      const result = await databaseService.createDepartment({
        ...formData,
        is_active: true
      });

      if (result.error) {
        showAlert('Error', result.message || 'Failed to create department');
      } else {
        // Reset form for next entry
        resetForm();
        
        // Show success message and navigate back
        const title = result.source === 'online' ? 'Success (Online)' : 'Success (Offline)';
        showAlert(title, result.message || 'Department created successfully! You can add another or go back.', () => {
          // Data will be automatically updated via event listeners in parent screens
          router.back();
        });
      }
    } catch (error: any) {
      showAlert('Error', error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Add Department
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.formCard, { backgroundColor: colors.cardBackground }, Shadows.small]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Department Information
          </Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>English Name *</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }
              ]}
              value={formData.name_en}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name_en: text }))}
              placeholder="Enter department name in English"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Arabic Name *</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }
              ]}
              value={formData.name_ar}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name_ar: text }))}
              placeholder="أدخل اسم القسم بالعربية"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>English Description</Text>
            <TextInput
              style={[
                styles.textArea,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }
              ]}
              value={formData.description_en}
              onChangeText={(text) => setFormData(prev => ({ ...prev, description_en: text }))}
              placeholder="Enter department description in English"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Arabic Description</Text>
            <TextInput
              style={[
                styles.textArea,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }
              ]}
              value={formData.description_ar}
              onChangeText={(text) => setFormData(prev => ({ ...prev, description_ar: text }))}
              placeholder="أدخل وصف القسم بالعربية"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Department Icon</Text>
            <View style={styles.iconGrid}>
              {departmentIcons.map((item) => (
                <TouchableOpacity
                  key={item.key}
                  style={[
                    styles.iconOption,
                    { 
                      backgroundColor: formData.icon === item.key ? colors.primary : colors.surface,
                      borderColor: formData.icon === item.key ? colors.primary : colors.border
                    }
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, icon: item.key }))}
                >
                  <MaterialIcons 
                    name={item.icon as keyof typeof MaterialIcons.glyphMap} 
                    size={24} 
                    color={formData.icon === item.key ? colors.background : colors.textMuted} 
                  />
                  <Text style={[
                    styles.iconLabel,
                    { 
                      color: formData.icon === item.key ? colors.background : colors.textMuted,
                      fontSize: 10
                    }
                  ]}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Online-First Save Info */}
        <View style={[styles.infoCard, { backgroundColor: colors.surfaceVariant }]}>
          <MaterialIcons name="cloud-upload" size={20} color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.text }]}>
            Will save online directly to Supabase database
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: colors.primary },
            loading && styles.disabledButton
          ]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={[styles.submitButtonText, { color: colors.background }]}>
            {loading ? 'Creating...' : 'Create Department'}
          </Text>
        </TouchableOpacity>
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
  formCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    height: 80,
    textAlignVertical: 'top',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconOption: {
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 4,
  },
  iconLabel: {
    marginTop: 2,
    textAlign: 'center',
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
  submitButton: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
});