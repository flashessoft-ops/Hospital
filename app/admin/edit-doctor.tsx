import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { databaseService } from '@/services/database';
import { Department, Doctor } from '@/services/types';
import { Shadows } from '@/constants/Colors';

export default function EditDoctorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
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
    is_available: true,
  });
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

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
    loadInitialData();
  }, [id]);

  const loadInitialData = async () => {
    try {
      console.log('📥 Loading initial data for edit doctor:', id);
      
      const [departmentsData, doctorData] = await Promise.all([
        databaseService.getDepartments(),
        id ? databaseService.getDoctorById(id) : Promise.resolve(null)
      ]);
      
      setDepartments(departmentsData);
      
      if (doctorData) {
        setDoctor(doctorData);
        setFormData({
          name_en: doctorData.name_en,
          name_ar: doctorData.name_ar,
          department_id: doctorData.department_id,
          specialization_en: doctorData.specialization_en,
          specialization_ar: doctorData.specialization_ar || '',
          education_en: doctorData.education_en || '',
          education_ar: doctorData.education_ar || '',
          experience_years: doctorData.experience_years?.toString() || '',
          phone: doctorData.phone || '',
          email: doctorData.email || '',
          is_available: doctorData.is_available,
        });
      }
    } catch (error) {
      console.error('❌ Error loading initial data:', error);
      showAlert('Error', 'Failed to load doctor information');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name_en || !formData.name_ar || !formData.department_id || !formData.specialization_en) {
      showAlert('Error', 'Please fill in all required fields');
      return;
    }

    if (!id) {
      showAlert('Error', 'Doctor ID not found');
      return;
    }

    setLoading(true);
    try {
      const updateData = {
        ...formData,
        experience_years: formData.experience_years ? parseInt(formData.experience_years) : null,
      };

      const result = await databaseService.updateDoctor(id, updateData);

      if (result.error) {
        showAlert('Error', result.message || 'Failed to update doctor');
      } else {
        const title = result.source === 'online' ? 'Success (Online)' : 'Success (Offline)';
        showAlert(title, result.message || 'Doctor updated successfully!', () => {
          router.back();
        });
      }
    } catch (error: any) {
      showAlert('Error', error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.headerBackground }]} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: colors.text }]}>Loading doctor information...</Text>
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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.headerBackground }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: colors.headerBackground, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>
          Edit Doctor
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.formCard, { backgroundColor: colors.cardBackground }, Shadows.small]}>
          <Text style={[styles.sectionTitle, { color: colors.headerText }]}>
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
            <Text style={[styles.label, { color: colors.text }]}>Education (English)</Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={formData.education_en}
              onChangeText={(text) => setFormData(prev => ({ ...prev, education_en: text }))}
              placeholder="Enter education background in English"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Education (Arabic)</Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={formData.education_ar}
              onChangeText={(text) => setFormData(prev => ({ ...prev, education_ar: text }))}
              placeholder="أدخل الخلفية التعليمية بالعربية"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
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

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Availability Status</Text>
            <View style={styles.availabilityContainer}>
              <TouchableOpacity
                style={[
                  styles.availabilityOption,
                  {
                    backgroundColor: formData.is_available ? colors.success : colors.surface,
                    borderColor: formData.is_available ? colors.success : colors.border
                  }
                ]}
                onPress={() => setFormData(prev => ({ ...prev, is_available: true }))}
              >
                <MaterialIcons 
                  name="check-circle" 
                  size={20} 
                  color={formData.is_available ? colors.background : colors.textMuted} 
                />
                <Text style={[
                  styles.availabilityText,
                  { color: formData.is_available ? colors.background : colors.textMuted }
                ]}>
                  Available
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.availabilityOption,
                  {
                    backgroundColor: !formData.is_available ? colors.error : colors.surface,
                    borderColor: !formData.is_available ? colors.error : colors.border
                  }
                ]}
                onPress={() => setFormData(prev => ({ ...prev, is_available: false }))}
              >
                <MaterialIcons 
                  name="cancel" 
                  size={20} 
                  color={!formData.is_available ? colors.background : colors.textMuted} 
                />
                <Text style={[
                  styles.availabilityText,
                  { color: !formData.is_available ? colors.background : colors.textMuted }
                ]}>
                  Unavailable
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Online-First Save Info */}
        <View style={[styles.infoCard, { backgroundColor: colors.surfaceVariant }]}>
          <MaterialIcons name="cloud-upload" size={20} color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.text }]}>
            Changes will be saved directly to Supabase database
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
              styles.submitButton,
              { backgroundColor: colors.primary },
              loading && styles.disabledButton
            ]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={[styles.submitButtonText, { color: colors.background }]}>
              {loading ? 'Updating...' : 'Update Doctor'}
            </Text>
          </TouchableOpacity>
        </View>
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
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    height: 80,
    textAlignVertical: 'top',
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
  availabilityContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  availabilityOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  availabilityText: {
    fontSize: 14,
    fontWeight: '600',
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
  submitButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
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