import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { supabase } from './supabase';
import { localDatabaseService } from './localDatabase';

class SyncManager {
  private isOnline = true;
  private syncInProgress = false;
  private listeners: (() => void)[] = [];

  constructor() {
    this.initializeNetworkMonitoring();
  }

  private async initializeNetworkMonitoring() {
    // Monitor network connectivity
    NetInfo.addEventListener(state => {
      const wasOffline = !this.isOnline;
      this.isOnline = state.isConnected ?? false;
      
      // If we just came back online, trigger sync
      if (wasOffline && this.isOnline) {
        console.log('Back online - triggering sync');
        this.syncWhenOnline();
      }
    });

    // Get initial network state
    const netState = await NetInfo.fetch();
    this.isOnline = netState.isConnected ?? false;
  }

  async syncWhenOnline(): Promise<void> {
    if (!this.isOnline || this.syncInProgress) {
      return;
    }

    this.syncInProgress = true;
    try {
      console.log('Auto-sync triggered...');
      
      // Sync pending operations
      await this.syncPendingOperations();
      
      // Refresh data from server
      await this.refreshFromServer();
      
      console.log('Auto-sync completed');
      this.notifyListeners();
    } catch (error) {
      console.error('Auto-sync failed:', error);
    } finally {
      this.syncInProgress = false;
    }
  }

  private async syncPendingOperations(): Promise<void> {
    const operations = await localDatabaseService.getPendingOperations();
    
    for (const operation of operations) {
      try {
        let success = false;

        switch (operation.type) {
          case 'create_department':
            const { data: deptData, error: deptError } = await supabase
              .from('departments')
              .insert(operation.data)
              .select()
              .single();
            
            if (!deptError && deptData) {
              // Update local storage with server data
              const localDepts = await localDatabaseService.getLocalDepartments();
              const updatedDepts = localDepts.map(d => 
                d.id.startsWith('local_dept_') && 
                d.name_en === operation.data.name_en ? deptData : d
              );
              await localDatabaseService.saveLocalDepartments(updatedDepts);
              success = true;
            }
            break;

          case 'create_doctor':
            const { data: docData, error: docError } = await supabase
              .from('doctors')
              .insert(operation.data)
              .select()
              .single();
            
            if (!docError && docData) {
              // Update local storage with server data
              const localDocs = await localDatabaseService.getLocalDoctors();
              const updatedDocs = localDocs.map(d => 
                d.id.startsWith('local_doc_') && 
                d.name_en === operation.data.name_en ? 
                { ...docData, schedules: [], leaves: [] } : d
              );
              await localDatabaseService.saveLocalDoctors(updatedDocs);
              success = true;
            }
            break;
        }

        if (success) {
          await localDatabaseService.removePendingOperation(operation.id);
          console.log('Successfully synced:', operation.type);
        }
      } catch (error) {
        console.log('Failed to sync operation:', operation.type);
      }
    }
  }

  private async refreshFromServer(): Promise<void> {
    try {
      // Refresh departments
      const { data: departments } = await supabase
        .from('departments')
        .select('*')
        .eq('is_active', true)
        .order('name_en');
      
      if (departments) {
        await localDatabaseService.saveLocalDepartments(departments);
      }

      // Refresh doctors
      const { data: doctors } = await supabase
        .from('doctors')
        .select(`
          *,
          department:departments(*),
          schedules:doctor_schedules(*),
          leaves:doctor_leaves(*)
        `)
        .eq('is_available', true)
        .order('name_en');
      
      if (doctors) {
        await localDatabaseService.saveLocalDoctors(doctors);
      }

      await localDatabaseService.updateLastSyncTime();
    } catch (error) {
      console.log('Server refresh failed:', error);
    }
  }

  // Public methods
  isConnected(): boolean {
    return this.isOnline;
  }

  isSyncing(): boolean {
    return this.syncInProgress;
  }

  addListener(callback: () => void): void {
    this.listeners.push(callback);
  }

  removeListener(callback: () => void): void {
    this.listeners = this.listeners.filter(l => l !== callback);
  }

  private notifyListeners(): void {
    this.listeners.forEach(callback => callback());
  }

  async forceSync(): Promise<void> {
    await this.syncWhenOnline();
  }
}

export const syncManager = new SyncManager();