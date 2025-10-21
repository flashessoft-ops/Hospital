import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { databaseService } from '@/services/database';
import { MedicalReport } from '@/services/types';
import AuthModal from '@/components/ui/AuthModal';
import { Shadows } from '@/constants/Colors';

export default function ReportsScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  
  const [reports, setReports] = useState<MedicalReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    if (user) {
      loadReports();
    }
  }, [user]);

  const loadReports = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      console.log('📋 Loading reports for user:', user.id);
      console.log('📋 User profile:', profile);
      
      let data: MedicalReport[] = [];
      
      // Try multiple search strategies
      if (profile?.hospital_register_number) {
        console.log('🔍 Searching by hospital register number:', profile.hospital_register_number);
        data = await databaseService.getPatientReports(profile.hospital_register_number);
      }
      
      // If no results with hospital register number, try user ID
      if (data.length === 0) {
        console.log('🔍 Searching by user ID:', user.id);
        data = await databaseService.getPatientReports(user.id);
      }
      
      // If still no results, try email
      if (data.length === 0 && user.email) {
        console.log('🔍 Searching by email:', user.email);
        data = await databaseService.getPatientReports(user.email);
      }
      
      console.log('📋 Loaded reports:', data.length);
      setReports(data);
    } catch (error) {
      console.error('❌ Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadReports();
    setRefreshing(false);
  };

  const renderReport = ({ item }: { item: MedicalReport }) => (
    <TouchableOpacity
      style={[
        styles.reportCard,
        { 
          backgroundColor: colors.cardBackground,
          borderColor: colors.border 
        },
        Shadows.small
      ]}
      activeOpacity={0.7}
    >
      <View style={styles.reportHeader}>
        <View style={[styles.reportIcon, { backgroundColor: colors.surfaceVariant }]}>
          <MaterialIcons name="description" size={24} color={colors.primary} />
        </View>
        <View style={styles.reportInfo}>
          <Text style={[styles.reportType, { color: colors.text }]}>
            {item.report_type}
          </Text>
          <Text style={[styles.reportDate, { color: colors.textSecondary }]}>
            {new Date(item.report_date).toLocaleDateString()}
          </Text>
          {item.doctor && (
            <Text style={[styles.doctorName, { color: colors.textMuted }]}>
              Dr. {item.doctor.name_en}
            </Text>
          )}
        </View>
        <View style={[
          styles.statusBadge,
          { backgroundColor: item.status === 'completed' ? colors.success : colors.warning }
        ]}>
          <Text style={[styles.statusText, { color: colors.background }]}>
            {t(item.status)}
          </Text>
        </View>
      </View>
      
      {item.notes && (
        <Text style={[styles.reportNotes, { color: colors.textSecondary }]} numberOfLines={2}>
          {item.notes}
        </Text>
      )}
      
      {item.items && item.items.length > 0 && (
        <View style={styles.itemsPreview}>
          <Text style={[styles.itemsCount, { color: colors.textMuted }]}>
            {item.items.length} {t('testResults')}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {t('medicalReports')}
          </Text>
        </View>
        
        <View style={styles.emptyContainer}>
          <MaterialIcons name="lock" size={64} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {t('loginRequired')}
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Please login to view your medical reports
          </Text>
          <TouchableOpacity
            style={[styles.loginButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowAuthModal(true)}
          >
            <Text style={[styles.loginButtonText, { color: colors.background }]}>
              {t('login')}
            </Text>
          </TouchableOpacity>
        </View>

        <AuthModal 
          visible={showAuthModal} 
          onClose={() => setShowAuthModal(false)} 
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {t('medicalReports')}
        </Text>
        <TouchableOpacity onPress={loadReports}>
          <MaterialIcons name="refresh" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <MaterialIcons name="hourglass-empty" size={48} color={colors.textMuted} />
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>
            Loading your medical reports...
          </Text>
        </View>
      ) : reports.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="description" size={64} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {t('noReports')}
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Your medical reports will appear here when available
          </Text>
          {profile?.hospital_register_number && (
            <Text style={[styles.registerInfo, { color: colors.textMuted }]}>
              Register Number: {profile.hospital_register_number}
            </Text>
          )}
        </View>
      ) : (
        <FlatList
          data={reports}
          renderItem={renderReport}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.reportsList}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  registerInfo: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  loginButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  reportsList: {
    padding: 16,
  },
  reportCard: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  reportIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  reportInfo: {
    flex: 1,
  },
  reportType: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  reportDate: {
    fontSize: 14,
    marginBottom: 2,
  },
  doctorName: {
    fontSize: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  reportNotes: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  itemsPreview: {
    marginTop: 4,
  },
  itemsCount: {
    fontSize: 12,
  },
});