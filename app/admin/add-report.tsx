import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { databaseService } from '@/services/database';
import { Doctor, ReportItem } from '@/services/types';
import { Shadows } from '@/constants/Colors';

const reportTypes = [
  'Blood Test', 'X-Ray', 'MRI', 'CT Scan', 'ECG', 'Ultrasound', 'Biopsy', 'Allergy Test'
];

const testStatuses = ['normal', 'high', 'low', 'critical'];

export default function AddReportScreen() {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    report_date: new Date().toISOString().split('T')[0],
    report_type: reportTypes[0],
    notes: '',
    hospital_register_number: ''
  });
  const [reportItems, setReportItems] = useState<Omit<ReportItem, 'id' | 'report_id' | 'created_at'>[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = async () => {
    try {
      const data = await databaseService.getAllDoctors();
      setDoctors(data);
    } catch (error) {
      console.error('Error loading doctors:', error);
    }
  };

  const showAlert = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const addReportItem = () => {
    setReportItems(prev => [...prev, {
      test_name: '',
      result_value: '',
      normal_range: '',
      unit: '',
      status: 'normal',
      notes: ''
    }]);
  };

  const updateReportItem = (index: number, field: keyof ReportItem, value: string) => {
    setReportItems(prev => prev.map((item, i) => 
      i === index ? { ...item, [field]: value } : item
    ));
  };

  const removeReportItem = (index: number) => {
    setReportItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!formData.hospital_register_number || !formData.doctor_id) {
      showAlert('Error', 'Please fill in hospital register number and select a doctor');
      return;
    }

    setLoading(true);
    try {
      // Create the medical report
      const reportData = {
        patient_id: formData.patient_id || formData.hospital_register_number, // Use register number as fallback
        doctor_id: formData.doctor_id,
        report_date: formData.report_date,
        report_type: formData.report_type,
        status: 'completed' as const,
        notes: formData.notes
      };

      const { data: report, error: reportError } = await databaseService.createMedicalReport(reportData);

      if (reportError || !report) {
        showAlert('Error', reportError?.message || 'Failed to create report');
        return;
      }

      // Add report items if any
      if (reportItems.length > 0) {
        const { error: itemsError } = await databaseService.addReportItems(report.id, reportItems);
        if (itemsError) {
          showAlert('Warning', 'Report created but failed to add some items');
        }
      }

      showAlert('Success', 'Medical report created successfully');
      router.back();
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
          Create Medical Report
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.formCard, { backgroundColor: colors.cardBackground }, Shadows.small]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Report Information
          </Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Hospital Register Number *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={formData.hospital_register_number}
              onChangeText={(text) => setFormData(prev => ({ ...prev, hospital_register_number: text }))}
              placeholder="Enter patient hospital register number"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Doctor *</Text>
            <View style={styles.pickerContainer}>
              {doctors.map((doctor) => (
                <TouchableOpacity
                  key={doctor.id}
                  style={[
                    styles.pickerOption,
                    {
                      backgroundColor: formData.doctor_id === doctor.id ? colors.primary : colors.surface,
                      borderColor: formData.doctor_id === doctor.id ? colors.primary : colors.border
                    }
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, doctor_id: doctor.id }))}
                >
                  <Text style={[
                    styles.pickerText,
                    { color: formData.doctor_id === doctor.id ? colors.background : colors.text }
                  ]}>
                    Dr. {language === 'arabic' ? doctor.name_ar : doctor.name_en}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Report Type</Text>
            <View style={styles.pickerContainer}>
              {reportTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.pickerOption,
                    {
                      backgroundColor: formData.report_type === type ? colors.primary : colors.surface,
                      borderColor: formData.report_type === type ? colors.primary : colors.border
                    }
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, report_type: type }))}
                >
                  <Text style={[
                    styles.pickerText,
                    { color: formData.report_type === type ? colors.background : colors.text }
                  ]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Report Date</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={formData.report_date}
              onChangeText={(text) => setFormData(prev => ({ ...prev, report_date: text }))}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Notes</Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              value={formData.notes}
              onChangeText={(text) => setFormData(prev => ({ ...prev, notes: text }))}
              placeholder="Additional notes about the report"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        <View style={[styles.formCard, { backgroundColor: colors.cardBackground }, Shadows.small]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Test Results
            </Text>
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.primary }]}
              onPress={addReportItem}
            >
              <MaterialIcons name="add" size={20} color={colors.background} />
              <Text style={[styles.addButtonText, { color: colors.background }]}>Add Test</Text>
            </TouchableOpacity>
          </View>

          {reportItems.map((item, index) => (
            <View key={index} style={[styles.testItem, { borderColor: colors.border }]}>
              <View style={styles.testHeader}>
                <Text style={[styles.testIndex, { color: colors.text }]}>Test {index + 1}</Text>
                <TouchableOpacity onPress={() => removeReportItem(index)}>
                  <MaterialIcons name="delete" size={20} color={colors.error} />
                </TouchableOpacity>
              </View>

              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                value={item.test_name}
                onChangeText={(text) => updateReportItem(index, 'test_name', text)}
                placeholder="Test Name (e.g., Hemoglobin)"
                placeholderTextColor={colors.textMuted}
              />

              <View style={styles.row}>
                <TextInput
                  style={[styles.halfInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                  value={item.result_value}
                  onChangeText={(text) => updateReportItem(index, 'result_value', text)}
                  placeholder="Result Value"
                  placeholderTextColor={colors.textMuted}
                />
                <TextInput
                  style={[styles.halfInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                  value={item.unit}
                  onChangeText={(text) => updateReportItem(index, 'unit', text)}
                  placeholder="Unit"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
                value={item.normal_range}
                onChangeText={(text) => updateReportItem(index, 'normal_range', text)}
                placeholder="Normal Range (e.g., 12-16 g/dL)"
                placeholderTextColor={colors.textMuted}
              />

              <View style={styles.statusContainer}>
                <Text style={[styles.label, { color: colors.text }]}>Status:</Text>
                <View style={styles.statusButtons}>
                  {testStatuses.map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={[
                        styles.statusButton,
                        {
                          backgroundColor: item.status === status ? colors.primary : colors.surface,
                          borderColor: item.status === status ? colors.primary : colors.border
                        }
                      ]}
                      onPress={() => updateReportItem(index, 'status', status)}
                    >
                      <Text style={[
                        styles.statusText,
                        { color: item.status === status ? colors.background : colors.text }
                      ]}>
                        {status}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          ))}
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
            {loading ? 'Creating Report...' : 'Create Report'}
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    marginBottom: 12,
  },
  halfInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginHorizontal: 4,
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
  row: {
    flexDirection: 'row',
    marginBottom: 12,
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
    marginBottom: 8,
  },
  pickerText: {
    fontSize: 14,
    fontWeight: '500',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  testItem: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  testHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  testIndex: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusContainer: {
    marginTop: 8,
  },
  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  statusButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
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