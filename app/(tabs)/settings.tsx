import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { databaseService } from '@/services/database';
import AuthModal from '@/components/ui/AuthModal';
import { Shadows } from '@/constants/Colors';

export default function SettingsScreen() {
  const { colors, theme, setTheme } = useTheme();
  const { t, language, setLanguage } = useLanguage();
  const { user, profile, signOut } = useAuth();
  
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [syncStats, setSyncStats] = useState({
    departments: 0,
    doctors: 0,
    reports: 0,
    pendingOperations: 0,
    lastSyncTime: 0
  });
  const [syncing, setSyncing] = useState(false);
  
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
      // Use window.alert for web compatibility
      if (typeof window !== 'undefined' && window.alert) {
        window.alert(`${title}: ${message}`);
        onOk?.();
      }
    }
  };

  useEffect(() => {
    if (profile?.role === 'admin') {
      loadSyncStats();
      const interval = setInterval(loadSyncStats, 30000); // Update every 30 seconds
      return () => clearInterval(interval);
    }
  }, [profile]);

  const loadSyncStats = async () => {
    try {
      const stats = await databaseService.getSyncStats();
      setSyncStats(stats);
    } catch (error) {
      console.error('Error loading sync stats:', error);
    }
  };

  const handleFullSync = async () => {
    if (syncing) return;
    
    setSyncing(true);
    
    try {
      console.log('🔄 Admin triggered manual sync...');
      
      const isOnline = databaseService.isCurrentlyOnline();
      if (!isOnline) {
        showAlert('Sync Error', 'No internet connection available for sync');
        return;
      }

      // Refresh data from server
      await Promise.all([
        databaseService.getDepartments(),
        databaseService.getAllDoctors()
      ]);
      
      await loadSyncStats();
      
      showAlert('Sync Success', 
        `Manual sync completed successfully!\n\n` +
        `Departments: ${syncStats.departments}\n` +
        `Doctors: ${syncStats.doctors}\n` +
        `Reports: ${syncStats.reports}`
      );
      
    } catch (error: any) {
      console.error('❌ Manual sync error:', error);
      showAlert('Sync Error', `Sync failed: ${error.message || 'Unknown error'}`);
    } finally {
      setSyncing(false);
    }
  };

  const handleSignOut = () => {
    showAlert(
      t('signOut'),
      'Are you sure you want to sign out?',
      async () => {
        await signOut();
      }
    );
  };

  const handleLanguageToggle = async () => {
    const newLanguage = language === 'english' ? 'arabic' : 'english';
    await setLanguage(newLanguage);
  };

  const handleThemeToggle = async () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    await setTheme(newTheme);
  };

  const formatLastSyncTime = (timestamp: number) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)} hours ago`;
    return date.toLocaleDateString();
  };

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    rightComponent,
    showChevron = true 
  }: {
    icon: keyof typeof MaterialIcons.glyphMap;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightComponent?: React.ReactNode;
    showChevron?: boolean;
  }) => (
    <TouchableOpacity
      style={[
        styles.settingItem,
        { 
          backgroundColor: colors.cardBackground,
          borderColor: colors.border 
        },
        Shadows.small
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.settingIcon, { backgroundColor: colors.surfaceVariant }]}>
        <MaterialIcons name={icon} size={24} color={colors.primary} />
      </View>
      
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, { color: colors.text }]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        )}
      </View>
      
      {rightComponent || (showChevron && (
        <MaterialIcons name="chevron-right" size={20} color={colors.textMuted} />
      ))}
    </TouchableOpacity>
  );

  const AdminSyncCard = () => (
    <View style={[styles.syncCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }, Shadows.small]}>
      <View style={styles.syncHeader}>
        <MaterialIcons name="sync" size={24} color={colors.primary} />
        <Text style={[styles.syncTitle, { color: colors.text }]}>
          Data Synchronization
        </Text>
        <View style={[
          styles.onlineStatus, 
          { 
            backgroundColor: databaseService.isCurrentlyOnline() ? colors.success + '20' : colors.error + '20',
            borderColor: databaseService.isCurrentlyOnline() ? colors.success : colors.error
          }
        ]}>
          <MaterialIcons 
            name={databaseService.isCurrentlyOnline() ? "cloud-done" : "cloud-off"} 
            size={16} 
            color={databaseService.isCurrentlyOnline() ? colors.success : colors.error} 
          />
          <Text style={[
            styles.onlineText, 
            { color: databaseService.isCurrentlyOnline() ? colors.success : colors.error }
          ]}>
            {databaseService.isCurrentlyOnline() ? 'Online' : 'Offline'}
          </Text>
        </View>
      </View>

      <View style={styles.syncStats}>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.primary }]}>
            {syncStats.departments}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            Departments
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.success }]}>
            {syncStats.doctors}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            Doctors
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.warning }]}>
            {syncStats.reports}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            Reports
          </Text>
        </View>
        {syncStats.pendingOperations > 0 && (
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.error }]}>
              {syncStats.pendingOperations}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Pending
            </Text>
          </View>
        )}
      </View>

      <Text style={[styles.lastSyncText, { color: colors.textSecondary }]}>
        Last sync: {formatLastSyncTime(syncStats.lastSyncTime)}
      </Text>

      <TouchableOpacity
        style={[
          styles.syncButton,
          { 
            backgroundColor: syncing ? colors.warning : colors.primary,
            opacity: syncing ? 0.7 : 1
          }
        ]}
        onPress={handleFullSync}
        disabled={syncing}
      >
        {syncing ? (
          <ActivityIndicator color={colors.background} />
        ) : (
          <MaterialIcons name="sync" size={20} color={colors.background} />
        )}
        <Text style={[styles.syncButtonText, { color: colors.background }]}>
          {syncing ? 'Syncing...' : 'Manual Sync'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {t('settings')}
        </Text>
        
        {/* Login/Profile Button */}
        {!user ? (
          <TouchableOpacity 
            style={[styles.loginButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowAuthModal(true)}
          >
            <MaterialIcons name="person" size={20} color={colors.background} />
            <Text style={[styles.loginButtonText, { color: colors.background }]}>
              {t('login')}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={[styles.profileBadge, { backgroundColor: profile?.role === 'admin' ? colors.warning : colors.primary }]}>
            <MaterialIcons 
              name={profile?.role === 'admin' ? 'admin-panel-settings' : 'person'} 
              size={16} 
              color={colors.background} 
            />
            <Text style={[styles.profileBadgeText, { color: colors.background }]}>
              {profile?.role === 'admin' ? 'Admin' : 'User'}
            </Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {user && profile && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t('profile')}
            </Text>
            
            <View style={[styles.profileCard, { backgroundColor: colors.cardBackground, borderColor: colors.border }, Shadows.small]}>
              <View style={styles.profileHeader}>
                <View style={[styles.avatarContainer, { backgroundColor: colors.primary }]}>
                  <MaterialIcons name="person" size={32} color={colors.background} />
                </View>
                <View style={styles.profileDetails}>
                  <Text style={[styles.profileName, { color: colors.text }]}>
                    {profile.display_name}
                  </Text>
                  <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
                    {profile.email}
                  </Text>
                  <View style={[styles.roleBadge, { 
                    backgroundColor: profile.role === 'admin' ? colors.warning : colors.primary 
                  }]}>
                    <MaterialIcons 
                      name={profile.role === 'admin' ? 'admin-panel-settings' : 'person'} 
                      size={16} 
                      color={colors.background} 
                    />
                    <Text style={[styles.roleText, { color: colors.background }]}>
                      {profile.role === 'admin' ? 'Administrator' : 'Patient'}
                    </Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.profileInfo}>
                <View style={styles.infoRow}>
                  <MaterialIcons name="phone" size={20} color={colors.textMuted} />
                  <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                    {profile.mobile}
                  </Text>
                </View>
                
                {profile.hospital_register_number && (
                  <View style={styles.infoRow}>
                    <MaterialIcons name="badge" size={20} color={colors.textMuted} />
                    <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                      Reg: {profile.hospital_register_number}
                    </Text>
                  </View>
                )}
                
                <View style={styles.infoRow}>
                  <MaterialIcons name="verified" size={20} color={profile.email_verified ? colors.success : colors.warning} />
                  <Text style={[styles.infoText, { color: profile.email_verified ? colors.success : colors.warning }]}>
                    {profile.email_verified ? 'Email Verified' : 'Email Not Verified'}
                  </Text>
                </View>
                
                <View style={styles.infoRow}>
                  <MaterialIcons name="access-time" size={20} color={colors.textMuted} />
                  <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                    Joined {new Date(profile.created_at).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              
              {profile.role === 'admin' && (
                <View style={[styles.adminSection, { backgroundColor: colors.warning, borderColor: colors.warning }]}>
                  <MaterialIcons name="security" size={20} color={colors.background} />
                  <Text style={[styles.adminText, { color: colors.background }]}>
                    Administrative Access Enabled (Online Mode)
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Admin Sync Section */}
        {profile?.role === 'admin' && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Admin Tools
            </Text>
            <AdminSyncCard />
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Preferences
          </Text>
          
          <SettingItem
            icon="language"
            title={t('language')}
            subtitle={language === 'english' ? 'English' : 'العربية'}
            onPress={handleLanguageToggle}
            rightComponent={
              <View style={styles.toggleContainer}>
                <Text style={[styles.toggleText, { color: colors.textMuted }]}>
                  {language === 'english' ? 'EN' : 'AR'}
                </Text>
                <MaterialIcons name="swap-horiz" size={20} color={colors.primary} />
              </View>
            }
          />
          
          <SettingItem
            icon="palette"
            title={t('theme')}
            subtitle={theme === 'light' ? t('light') : t('dark')}
            onPress={handleThemeToggle}
            rightComponent={
              <View style={styles.toggleContainer}>
                <MaterialIcons 
                  name={theme === 'light' ? 'light-mode' : 'dark-mode'} 
                  size={20} 
                  color={colors.primary} 
                />
              </View>
            }
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Information
          </Text>
          
          <SettingItem
            icon="info"
            title={t('appInfo')}
            subtitle="Hospital Management System v1.0 (Online Mode)"
            showChevron={false}
          />
          
          <SettingItem
            icon="local-hospital"
            title="About Hospital"
            subtitle="Modern healthcare management - Direct online access"
            showChevron={false}
          />
        </View>

        {user && (
          <View style={styles.section}>
            <TouchableOpacity
              style={[
                styles.signOutButton,
                { 
                  backgroundColor: colors.error,
                  borderColor: colors.error 
                },
                Shadows.small
              ]}
              onPress={handleSignOut}
              activeOpacity={0.7}
            >
              <MaterialIcons name="logout" size={24} color={colors.background} />
              <Text style={[styles.signOutText, { color: colors.background }]}>
                {t('signOut')}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Auth Modal */}
      <AuthModal 
        visible={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />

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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  loginButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  profileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  profileBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '500',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '600',
  },
  profileCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileDetails: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    marginBottom: 8,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  profileInfo: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    marginLeft: 12,
  },
  adminSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 16,
  },
  adminText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  syncCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  syncHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  syncTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginLeft: 12,
  },
  onlineStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  onlineText: {
    fontSize: 12,
    fontWeight: '600',
  },
  syncStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  lastSyncText: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 16,
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  syncButtonText: {
    fontSize: 14,
    fontWeight: '600',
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