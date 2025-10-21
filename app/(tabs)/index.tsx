import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import NetInfo from '@react-native-community/netinfo';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { databaseService } from '@/services/database';
import { Department } from '@/services/types';
import LoadingScreen from '@/components/ui/LoadingScreen';
import DepartmentCard from '@/components/DepartmentCard';
import { Shadows } from '@/constants/Colors';

export default function HomeScreen() {
  const { colors } = useTheme();
  const { t, isRTL } = useLanguage();
  const { user, profile, loading: authLoading } = useAuth();
  
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddPopup, setShowAddPopup] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  // Load departments with event listener
  const loadDepartments = useCallback(async () => {
    try {
      console.log('📥 Loading departments...');
      const data = await databaseService.getDepartments();
      console.log('✅ Departments loaded:', data.length, 'departments');
      setDepartments(data);
      return data;
    } catch (error) {
      console.error('❌ Error loading departments:', error);
      return [];
    }
  }, []);

  // Initialize data and set up listeners
  useEffect(() => {
    initializeData();
    
    // Listen for departments changes
    databaseService.onDepartmentsChange(loadDepartments);
    
    // Monitor network connectivity
    const unsubscribe = NetInfo.addEventListener(state => {
      const nowOnline = state.isConnected ?? false;
      setIsOnline(nowOnline);
      console.log('🌐 Network status changed:', nowOnline ? 'ONLINE' : 'OFFLINE');
      
      // Refresh data when coming back online
      if (nowOnline) {
        loadDepartments();
      }
    });

    return () => {
      unsubscribe();
      databaseService.offDepartmentsChange(loadDepartments);
    };
  }, [loadDepartments]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      console.log('🔍 Screen focused - refreshing data');
      loadDepartments();
    }, [loadDepartments])
  );

  const initializeData = async () => {
    try {
      console.log('🚀 Initializing application data...');
      await databaseService.initializeDatabase();
      await loadDepartments();
    } catch (error) {
      console.error('❌ Error initializing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (refreshing) return;
    
    setRefreshing(true);
    try {
      console.log('🔄 Manual refresh triggered...');
      await loadDepartments();
      console.log('✅ Manual refresh completed');
    } catch (error) {
      console.error('❌ Error during refresh:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleDepartmentPress = (department: Department) => {
    router.push(`/department/${department.id}`);
  };

  const renderDepartment = ({ item }: { item: Department }) => (
    <DepartmentCard
      department={item}
      onPress={() => handleDepartmentPress(item)}
    />
  );

  if (authLoading || loading) {
    return <LoadingScreen />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: '#7B2CBF', borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.headerTitle, { color: '#FFFFFF' }]}>
            {t('welcomeTitle')}
          </Text>
          {user && profile && (
            <Text style={[styles.headerSubtitle, { color: '#FFFFFF', opacity: 0.8 }]}>
              {t('welcomeSubtitle')}, {profile.display_name}
            </Text>
          )}
        </View>
        
        <View style={styles.headerActions}>
          <View style={[
            styles.networkStatus, 
            { 
              backgroundColor: isOnline ? colors.success + '20' : colors.error + '20',
              borderColor: isOnline ? colors.success : colors.error,
              borderWidth: 1
            }
          ]}>
            <MaterialIcons 
              name={isOnline ? "wifi" : "wifi-off"} 
              size={16} 
              color={isOnline ? colors.success : colors.error} 
            />
            <Text style={[
              styles.networkText, 
              { 
                color: isOnline ? colors.success : colors.error,
                fontWeight: '600'
              }
            ]}>
              {isOnline ? 'Online' : 'Offline'}
            </Text>
          </View>

          <TouchableOpacity 
            style={[
              styles.refreshButton, 
              { 
                backgroundColor: refreshing ? colors.warning : colors.surface,
                borderColor: colors.border,
                borderWidth: 1
              }
            ]}
            onPress={handleRefresh}
            disabled={refreshing}
          >
            <MaterialIcons 
              name={refreshing ? "sync" : "refresh"} 
              size={20} 
              color={refreshing ? colors.background : colors.primary} 
            />
          </TouchableOpacity>

          {profile?.role === 'admin' && (
            <TouchableOpacity 
              style={[styles.adminButton, { backgroundColor: '#FFFFFF' }]}
              onPress={() => router.push('/admin')}
            >
              <MaterialIcons name="admin-panel-settings" size={20} color="#7B2CBF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('departments')}
          </Text>
          
          {profile?.role === 'admin' && !refreshing && (
            <TouchableOpacity
              style={[styles.sectionAddButton, { backgroundColor: colors.primary }, Shadows.small]}
              onPress={() => setShowAddPopup(true)}
            >
              <MaterialIcons name="add" size={20} color={colors.background} />
              <Text style={[styles.sectionAddText, { color: colors.background }]}>
                Add Content
              </Text>
            </TouchableOpacity>
          )}
        </View>
        
        {departments.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="local-hospital" size={64} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {isOnline ? 'No Departments Available' : 'No Internet Connection'}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              {profile?.role === 'admin' 
                ? 'Start by adding departments and doctors to the system'
                : isOnline 
                  ? 'Please contact administrator to set up departments'
                  : 'Please check your internet connection'
              }
            </Text>
            
            {profile?.role === 'admin' && isOnline && (
              <TouchableOpacity
                style={[styles.addContentButton, { backgroundColor: colors.primary }, Shadows.large]}
                onPress={() => setShowAddPopup(true)}
              >
                <MaterialIcons name="add" size={28} color={colors.background} />
                <Text style={[styles.addContentText, { color: colors.background }]}>
                  Add Departments & Doctors
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <FlatList
            data={departments}
            renderItem={renderDepartment}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.departmentsList}
            numColumns={2}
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
      </View>

      {profile?.role === 'admin' && isOnline && departments.length > 0 && (
        <TouchableOpacity
          style={[styles.floatingActionButton, { backgroundColor: colors.primary }, Shadows.large]}
          onPress={() => setShowAddPopup(true)}
        >
          <MaterialIcons name="add" size={32} color={colors.background} />
        </TouchableOpacity>
      )}

      <Modal
        visible={showAddPopup}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddPopup(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.addPopupContainer, { backgroundColor: colors.cardBackground }, Shadows.large]}>
            <View style={styles.popupHeader}>
              <MaterialIcons name="add-circle" size={32} color={colors.primary} />
              <Text style={[styles.popupTitle, { color: colors.text }]}>
                Add Content
              </Text>
              <View style={[
                styles.popupNetworkStatus, 
                { backgroundColor: isOnline ? colors.success : colors.error }
              ]}>
                <MaterialIcons 
                  name={isOnline ? "cloud-done" : "cloud-off"} 
                  size={16} 
                  color={colors.background} 
                />
                <Text style={[styles.popupNetworkText, { color: colors.background }]}>
                  {isOnline ? 'Online' : 'Offline'}
                </Text>
              </View>
            </View>
            <Text style={[styles.popupSubtitle, { color: colors.textSecondary }]}>
              {isOnline 
                ? 'Data will be saved directly to online database'
                : 'Internet connection required to add content'
              }
            </Text>
            
            <TouchableOpacity
              style={[
                styles.popupButton, 
                { backgroundColor: isOnline ? colors.primary : colors.textMuted }, 
                Shadows.small
              ]}
              onPress={() => {
                setShowAddPopup(false);
                router.push('/admin/add-department');
              }}
              disabled={!isOnline}
            >
              <MaterialIcons name="domain" size={32} color={colors.background} />
              <View style={styles.popupButtonContent}>
                <Text style={[styles.popupButtonTitle, { color: colors.background }]}>
                  Add Department
                </Text>
                <Text style={[styles.popupButtonDesc, { color: colors.background }]}>
                  Create a new hospital department
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={colors.background} />
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.popupButton, 
                { backgroundColor: isOnline ? colors.success : colors.textMuted }, 
                Shadows.small
              ]}
              onPress={() => {
                setShowAddPopup(false);
                router.push('/admin/add-doctor');
              }}
              disabled={!isOnline}
            >
              <MaterialIcons name="medical-services" size={32} color={colors.background} />
              <View style={styles.popupButtonContent}>
                <Text style={[styles.popupButtonTitle, { color: colors.background }]}>
                  Add Doctor
                </Text>
                <Text style={[styles.popupButtonDesc, { color: colors.background }]}>
                  Add a new doctor to the system
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={colors.background} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.popupButton, 
                { backgroundColor: isOnline ? colors.warning : colors.textMuted }, 
                Shadows.small
              ]}
              onPress={() => {
                setShowAddPopup(false);
                router.push('/admin/add-report');
              }}
              disabled={!isOnline}
            >
              <MaterialIcons name="note-add" size={32} color={colors.background} />
              <View style={styles.popupButtonContent}>
                <Text style={[styles.popupButtonTitle, { color: colors.background }]}>
                  Add Medical Report
                </Text>
                <Text style={[styles.popupButtonDesc, { color: colors.background }]}>
                  Create a new patient report
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={colors.background} />
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.cancelButton, { borderColor: colors.border }]}
              onPress={() => setShowAddPopup(false)}
            >
              <Text style={[styles.cancelButtonText, { color: colors.text }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  headerSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  networkStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  networkText: {
    fontSize: 12,
    fontWeight: '600',
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  adminButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  sectionAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 4,
  },
  sectionAddText: {
    fontSize: 12,
    fontWeight: '600',
  },
  departmentsList: {
    paddingHorizontal: 8,
    paddingBottom: 16,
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
  addContentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 28,
    gap: 12,
    minWidth: 280,
  },
  addContentText: {
    fontSize: 16,
    fontWeight: '600',
  },
  floatingActionButton: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  addPopupContainer: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
  },
  popupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  popupTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 12,
  },
  popupNetworkStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  popupNetworkText: {
    fontSize: 10,
    fontWeight: '600',
  },
  popupSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  popupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  popupButtonContent: {
    flex: 1,
    marginLeft: 16,
  },
  popupButtonTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  popupButtonDesc: {
    fontSize: 14,
    opacity: 0.9,
  },
  cancelButton: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
});