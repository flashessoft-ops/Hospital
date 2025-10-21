import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { databaseService } from '@/services/database';
import { Department } from '@/services/types';
import { Shadows } from '@/constants/Colors';

export default function AddDoctorScreen() {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  
  const [departments, setDepartments] = useState<Department[]>([]);
  const [formData, setFormData] = useState({
    name_en: '',
    name_ar: '',
    department_id: '',
    specialization_en: '',
    specialization_ar: '',
    education_en: '',
    education_ar: '',
    experience_years: '',
    phone: '',
    email: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      const data = await databaseService.getDepartments();
      setDepartments(data);
    } catch (error) {
      console.error('Error loading departments:', error);
    }
  };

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
      department_id: '',
      specialization_en: '',
      specialization_ar: '',
      education_en: '',
      education_ar: '',
      experience_years: '',
      phone: '',
      email: '',
    });
  };

  const handleSubmit = async () => {
    if (!formData.name_en || !formData.name_ar || !formData.department_id || !formData.specialization_en) {
      showAlert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const doctorData = {
        ...formData,
        experience_years: formData.experience_years ? parseInt(formData.experience_years) : null,
        is_available: true
      };

      const result = await databaseService.createDoctor(doctorData);

      if (result.error) {
        showAlert('Error', result.message || 'Failed to create doctor');
      } else {
        // Reset form for next entry
        resetForm();
        
        // Show success message and navigate back
        const title = result.source === 'online' ? 'Success (Online)' : 'Success (Offline)';
        showAlert(title, result.message || 'Doctor created successfully! You can add another or go back.', () => {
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
          Add Doctor
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.formCard, { backgroundColor: colors.cardBackground }, Shadows.small]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Doctor Information
          </Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>English Name *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={formData.name_en}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name_en: text }))}
              placeholder="Enter doctor name in English"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Arabic Name *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={formData.name_ar}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name_ar: text }))}
              placeholder="أدخل اسم الطبيب بالعربية"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Department *</Text>
            <View style={styles.pickerContainer}>
              {departments.map((dept) => (
                <TouchableOpacity
                  key={dept.id}
                  style={[
                    styles.pickerOption,
                    {
                      backgroundColor: formData.department_id === dept.id ? colors.primary : colors.surface,
                      borderColor: formData.department_id === dept.id ? colors.primary : colors.border
                    }
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, department_id: dept.id }))}
                >
                  <Text style={[
                    styles.pickerText,
                    { color: formData.department_id === dept.id ? colors.background : colors.text }
                  ]}>
                    {language === 'arabic' ? dept.name_ar : dept.name_en}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Specialization (English) *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={formData.specialization_en}
              onChangeText={(text) => setFormData(prev => ({ ...prev, specialization_en: text }))}
              placeholder="e.g., Cardiologist"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Specialization (Arabic)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={formData.specialization_ar}
              onChangeText={(text) => setFormData(prev => ({ ...prev, specialization_ar: text }))}
              placeholder="مثال: طبيب قلب"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Experience (Years)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={formData.experience_years}
              onChangeText={(text) => setFormData(prev => ({ ...prev, experience_years: text }))}
              placeholder="e.g., 10"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Phone</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={formData.phone}
              onChangeText={(text) => setFormData(prev => ({ ...prev, phone: text }))}
              placeholder="+20 12 3456 7890"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Email</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={formData.email}
              onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
              placeholder="doctor@hospital.com"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
            />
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
            {loading ? 'Adding Doctor...' : 'Add Doctor'}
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
    marginBottom: 16,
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
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickerOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  pickerText: {
    fontSize: 14,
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