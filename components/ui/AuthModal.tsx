import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Modal, 
  ScrollView,
  Platform,
  Alert,
  KeyboardAvoidingView,
  ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { RegisterData } from '@/services/types';

interface AuthModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function AuthModal({ visible, onClose }: AuthModalProps) {
  const { colors } = useTheme();
  const { t, isRTL } = useLanguage();
  const { signIn, signUp } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<RegisterData>({
    email: '',
    password: '',
    confirmPassword: '',
    display_name: '',
    mobile: '',
    hospital_register_number: ''
  });

  // Web alert state
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    onOk?: () => void;
  }>({ visible: false, title: '', message: '' });

  const showAlert = (title: string, message: string, onOk?: () => void) => {
    if (Platform.OS === 'web') {
      setAlertConfig({ visible: true, title, message, onOk });
    } else {
      Alert.alert(title, message, onOk ? [{ text: 'OK', onPress: onOk }] : undefined);
    }
  };

  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      display_name: '',
      mobile: '',
      hospital_register_number: ''
    });
    setIsAdminMode(false);
  };

  const useTestCredentials = (type: 'patient' | 'admin') => {
    if (type === 'admin') {
      setFormData(prev => ({
        ...prev,
        email: 'admin@test.com',
        password: '123456'
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        email: 'patient@test.com',
        password: '123456'
      }));
    }
  };

  const handleSubmit = async () => {
    if (loading) return;
    
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await signIn(formData.email, formData.password);
        if (error) {
          let errorMessage = error.message;
          if (error.message.includes('Invalid login credentials')) {
            errorMessage = 'Invalid email or password. Try the test credentials:\n\nPatient: patient@test.com / 123456\nAdmin: admin@test.com / 123456\n\nOr create a new account.';
          }
          showAlert('Login Failed', errorMessage);
        } else {
          showAlert('Success', 'Login successful!', () => {
            resetForm();
            onClose();
          });
        }
      } else {
        if (formData.password !== formData.confirmPassword) {
          showAlert('Error', 'Passwords do not match');
          return;
        }

        // Add role to form data for registration
        const registrationData = {
          ...formData,
          role: isAdminMode ? 'admin' : 'patient'
        };

        const { error } = await signUp(registrationData);
        if (error) {
          showAlert('Registration Failed', error.message);
        } else {
          showAlert('Success', 
            isAdminMode 
              ? 'Admin account created successfully! Please check your email to verify your account, then you can log in with full admin privileges.'
              : 'Patient account created successfully! Please check your email to verify your account.',
            () => {
              resetForm();
              setIsLogin(true);
            }
          );
        }
      }
    } catch (error: any) {
      showAlert('Error', error.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    resetForm();
  };

  return (
    <>
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}
      >
        <KeyboardAvoidingView 
          style={[styles.container, { backgroundColor: colors.background }]}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={styles.headerContent}>
              <Text style={[styles.headerTitle, { color: colors.text }]}>
                {isLogin ? 'Login' : (isAdminMode ? 'Create Admin Account' : 'Create Patient Account')}
              </Text>
              {!isLogin && (
                <View style={[styles.modeBadge, { 
                  backgroundColor: isAdminMode ? colors.warning : colors.primary 
                }]}>
                  <MaterialIcons 
                    name={isAdminMode ? 'admin-panel-settings' : 'person'} 
                    size={16} 
                    color={colors.background} 
                  />
                  <Text style={[styles.modeText, { color: colors.background }]}>
                    {isAdminMode ? 'Admin' : 'Patient'}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <MaterialIcons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {isLogin && (
              <View style={[styles.testCredentials, { backgroundColor: colors.surfaceVariant }]}>
                <Text style={[styles.testTitle, { color: colors.text }]}>
                  Test Credentials Available:
                </Text>
                <View style={styles.credentialButtons}>
                  <TouchableOpacity
                    style={[styles.credentialButton, { backgroundColor: colors.primary }]}
                    onPress={() => useTestCredentials('patient')}
                  >
                    <MaterialIcons name="person" size={16} color={colors.background} />
                    <Text style={[styles.credentialButtonText, { color: colors.background }]}>
                      Patient Login
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.credentialButton, { backgroundColor: colors.warning }]}
                    onPress={() => useTestCredentials('admin')}
                  >
                    <MaterialIcons name="admin-panel-settings" size={16} color={colors.background} />
                    <Text style={[styles.credentialButtonText, { color: colors.background }]}>
                      Admin Login
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <View style={styles.form}>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: colors.surface, 
                  borderColor: colors.border,
                  color: colors.text,
                  textAlign: isRTL ? 'right' : 'left'
                }]}
                placeholder="Email"
                placeholderTextColor={colors.textMuted}
                value={formData.email}
                onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <TextInput
                style={[styles.input, { 
                  backgroundColor: colors.surface, 
                  borderColor: colors.border,
                  color: colors.text,
                  textAlign: isRTL ? 'right' : 'left'
                }]}
                placeholder="Password"
                placeholderTextColor={colors.textMuted}
                value={formData.password}
                onChangeText={(text) => setFormData(prev => ({ ...prev, password: text }))}
                secureTextEntry
              />

              {!isLogin && (
                <>
                  <TextInput
                    style={[styles.input, { 
                      backgroundColor: colors.surface, 
                      borderColor: colors.border,
                      color: colors.text,
                      textAlign: isRTL ? 'right' : 'left'
                    }]}
                    placeholder="Confirm Password"
                    placeholderTextColor={colors.textMuted}
                    value={formData.confirmPassword}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, confirmPassword: text }))}
                    secureTextEntry
                  />

                  <TextInput
                    style={[styles.input, { 
                      backgroundColor: colors.surface, 
                      borderColor: colors.border,
                      color: colors.text,
                      textAlign: isRTL ? 'right' : 'left'
                    }]}
                    placeholder="Full Name"
                    placeholderTextColor={colors.textMuted}
                    value={formData.display_name}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, display_name: text }))}
                  />

                  <TextInput
                    style={[styles.input, { 
                      backgroundColor: colors.surface, 
                      borderColor: colors.border,
                      color: colors.text,
                      textAlign: isRTL ? 'right' : 'left'
                    }]}
                    placeholder="Mobile Number"
                    placeholderTextColor={colors.textMuted}
                    value={formData.mobile}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, mobile: text }))}
                    keyboardType="phone-pad"
                  />

                  {!isAdminMode && (
                    <TextInput
                      style={[styles.input, { 
                        backgroundColor: colors.surface, 
                        borderColor: colors.border,
                        color: colors.text,
                        textAlign: isRTL ? 'right' : 'left'
                      }]}
                      placeholder="Hospital Registration Number (Optional)"
                      placeholderTextColor={colors.textMuted}
                      value={formData.hospital_register_number}
                      onChangeText={(text) => setFormData(prev => ({ ...prev, hospital_register_number: text }))}
                    />
                  )}

                  <View style={styles.roleSelection}>
                    <Text style={[styles.roleLabel, { color: colors.text }]}>Account Type:</Text>
                    <View style={styles.roleButtons}>
                      <TouchableOpacity
                        style={[
                          styles.roleButton,
                          {
                            backgroundColor: !isAdminMode ? colors.primary : colors.surface,
                            borderColor: !isAdminMode ? colors.primary : colors.border
                          }
                        ]}
                        onPress={() => setIsAdminMode(false)}
                      >
                        <MaterialIcons 
                          name="person" 
                          size={20} 
                          color={!isAdminMode ? colors.background : colors.textMuted} 
                        />
                        <Text style={[
                          styles.roleButtonText,
                          { color: !isAdminMode ? colors.background : colors.textMuted }
                        ]}>
                          Patient
                        </Text>
                      </TouchableOpacity>
                      
                      <TouchableOpacity
                        style={[
                          styles.roleButton,
                          {
                            backgroundColor: isAdminMode ? colors.warning : colors.surface,
                            borderColor: isAdminMode ? colors.warning : colors.border
                          }
                        ]}
                        onPress={() => setIsAdminMode(true)}
                      >
                        <MaterialIcons 
                          name="admin-panel-settings" 
                          size={20} 
                          color={isAdminMode ? colors.background : colors.textMuted} 
                        />
                        <Text style={[
                          styles.roleButtonText,
                          { color: isAdminMode ? colors.background : colors.textMuted }
                        ]}>
                          Admin
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </>
              )}

              <TouchableOpacity
                style={[styles.submitButton, { backgroundColor: colors.primary }]}
                onPress={handleSubmit}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.background} />
                ) : (
                  <Text style={[styles.submitButtonText, { color: colors.background }]}>
                    {isLogin ? 'Sign In' : (isAdminMode ? 'Create Admin Account' : 'Create Patient Account')}
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={toggleMode} style={styles.toggleButton}>
                <Text style={[styles.toggleButtonText, { color: colors.primary }]}>
                  {isLogin 
                    ? 'Need an account? Create one here' 
                    : 'Already have an account? Sign in'
                  }
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginRight: 12,
  },
  modeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  modeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  testCredentials: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  testTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  credentialButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  credentialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  credentialButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  form: {
    padding: 24,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
    fontSize: 16,
  },
  roleSelection: {
    marginBottom: 16,
  },
  roleLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  roleButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  roleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  roleButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  submitButton: {
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  toggleButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  toggleButtonText: {
    fontSize: 14,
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