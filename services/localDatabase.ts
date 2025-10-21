import AsyncStorage from '@react-native-async-storage/async-storage';
import { Department, Doctor, MedicalReport, UserProfile } from './types';

// Local storage keys
const STORAGE_KEYS = {
  DEPARTMENTS: 'local_departments',
  DOCTORS: 'local_doctors',
  REPORTS: 'local_reports',
  USERS: 'local_users',
  SYNC_STATUS: 'sync_status',
  PENDING_OPERATIONS: 'pending_operations'
};

interface PendingOperation {
  id: string;
  type: 'create_department' | 'create_doctor' | 'create_report' | 'update_department' | 'update_doctor';
  data: any;
  local_id?: string; // Track local ID for replacement
  timestamp: number;
}

class LocalDatabaseService {
  // Initialize with sample data
  async initializeLocalData() {
    try {
      // Check if data already exists
      const existingDepartments = await this.getLocalDepartments();
      if (existingDepartments.length > 0) {
        console.log('✅ Local data already exists, skipping initialization');
        return;
      }

      console.log('🔄 Initializing local database with sample data...');

      // Initialize with sample departments
      const sampleDepartments: Department[] = [
        {
          id: 'dept-1',
          name_en: 'Cardiology',
          name_ar: 'أمراض القلب',
          description_en: 'Heart and cardiovascular care',
          description_ar: 'رعاية القلب والأوعية الدموية',
          icon: 'heart',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'dept-2',
          name_en: 'Neurology',
          name_ar: 'طب الأعصاب',
          description_en: 'Brain and nervous system',
          description_ar: 'الدماغ والجهاز العصبي',
          icon: 'brain',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'dept-3',
          name_en: 'Orthopedics',
          name_ar: 'جراحة العظام',
          description_en: 'Bone and joint care',
          description_ar: 'رعاية العظام والمفاصل',
          icon: 'bone',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'dept-4',
          name_en: 'Pediatrics',
          name_ar: 'طب الأطفال',
          description_en: 'Child healthcare',
          description_ar: 'رعاية صحة الطفل',
          icon: 'baby',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'dept-5',
          name_en: 'Dermatology',
          name_ar: 'الأمراض الجلدية',
          description_en: 'Skin and hair care',
          description_ar: 'العناية بالجلد والشعر',
          icon: 'face',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'dept-6',
          name_en: 'General Medicine',
          name_ar: 'الطب العام',
          description_en: 'General healthcare services',
          description_ar: 'خدمات الرعاية الصحية العامة',
          icon: 'medical-services',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];

      // Initialize with sample doctors
      const sampleDoctors: Doctor[] = [
        {
          id: 'doc-1',
          name_en: 'Dr. Ahmed Hassan',
          name_ar: 'د. أحمد حسن',
          department_id: 'dept-1',
          specialization_en: 'Cardiologist',
          specialization_ar: 'طبيب قلب',
          education_en: 'MD Cardiology, Cairo University',
          education_ar: 'دكتوراه في أمراض القلب، جامعة القاهرة',
          experience_years: 15,
          phone: '+20 12 3456 7890',
          email: 'ahmed.hassan@hospital.com',
          photo_url: null,
          is_available: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          schedules: [
            {
              id: 'sch-1',
              doctor_id: 'doc-1',
              day_of_week: 1,
              start_time: '09:00',
              end_time: '17:00',
              is_active: true,
              created_at: new Date().toISOString()
            },
            {
              id: 'sch-2',
              doctor_id: 'doc-1',
              day_of_week: 2,
              start_time: '09:00',
              end_time: '17:00',
              is_active: true,
              created_at: new Date().toISOString()
            }
          ],
          leaves: []
        },
        {
          id: 'doc-2',
          name_en: 'Dr. Sarah Mohamed',
          name_ar: 'د. سارة محمد',
          department_id: 'dept-2',
          specialization_en: 'Neurologist',
          specialization_ar: 'طبيب أعصاب',
          education_en: 'MD Neurology, Alexandria University',
          education_ar: 'دكتوراه في طب الأعصاب، جامعة الإسكندرية',
          experience_years: 12,
          phone: '+20 11 2345 6789',
          email: 'sarah.mohamed@hospital.com',
          photo_url: null,
          is_available: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          schedules: [
            {
              id: 'sch-3',
              doctor_id: 'doc-2',
              day_of_week: 0,
              start_time: '10:00',
              end_time: '16:00',
              is_active: true,
              created_at: new Date().toISOString()
            },
            {
              id: 'sch-4',
              doctor_id: 'doc-2',
              day_of_week: 2,
              start_time: '10:00',
              end_time: '16:00',
              is_active: true,
              created_at: new Date().toISOString()
            }
          ],
          leaves: []
        },
        {
          id: 'doc-3',
          name_en: 'Dr. Omar Ali',
          name_ar: 'د. عمر علي',
          department_id: 'dept-3',
          specialization_en: 'Orthopedic Surgeon',
          specialization_ar: 'جراح عظام',
          education_en: 'MD Orthopedics, Ain Shams University',
          education_ar: 'دكتوراه في جراحة العظام، جامعة عين شمس',
          experience_years: 18,
          phone: '+20 10 1234 5678',
          email: 'omar.ali@hospital.com',
          photo_url: null,
          is_available: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          schedules: [
            {
              id: 'sch-5',
              doctor_id: 'doc-3',
              day_of_week: 1,
              start_time: '08:00',
              end_time: '14:00',
              is_active: true,
              created_at: new Date().toISOString()
            }
          ],
          leaves: []
        },
        {
          id: 'doc-4',
          name_en: 'Dr. Fatima Al-Zahra',
          name_ar: 'د. فاطمة الزهراء',
          department_id: 'dept-4',
          specialization_en: 'Pediatrician',
          specialization_ar: 'طبيب أطفال',
          education_en: 'MD Pediatrics, Cairo University',
          education_ar: 'دكتوراه في طب الأطفال، جامعة القاهرة',
          experience_years: 10,
          phone: '+20 12 7890 1234',
          email: 'fatima.alzahra@hospital.com',
          photo_url: null,
          is_available: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          schedules: [
            {
              id: 'sch-6',
              doctor_id: 'doc-4',
              day_of_week: 0,
              start_time: '09:00',
              end_time: '15:00',
              is_active: true,
              created_at: new Date().toISOString()
            },
            {
              id: 'sch-7',
              doctor_id: 'doc-4',
              day_of_week: 2,
              start_time: '09:00',
              end_time: '15:00',
              is_active: true,
              created_at: new Date().toISOString()
            }
          ],
          leaves: []
        },
        {
          id: 'doc-5',
          name_en: 'Dr. Hassan Mahmoud',
          name_ar: 'د. حسن محمود',
          department_id: 'dept-5',
          specialization_en: 'Dermatologist',
          specialization_ar: 'طبيب جلدية',
          education_en: 'MD Dermatology, Alexandria University',
          education_ar: 'دكتوراه في الأمراض الجلدية، جامعة الإسكندرية',
          experience_years: 8,
          phone: '+20 11 5678 9012',
          email: 'hassan.mahmoud@hospital.com',
          photo_url: null,
          is_available: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          schedules: [
            {
              id: 'sch-8',
              doctor_id: 'doc-5',
              day_of_week: 1,
              start_time: '10:00',
              end_time: '16:00',
              is_active: true,
              created_at: new Date().toISOString()
            }
          ],
          leaves: []
        },
        {
          id: 'doc-6',
          name_en: 'Dr. Nadia Ibrahim',
          name_ar: 'د. نادية إبراهيم',
          department_id: 'dept-6',
          specialization_en: 'General Practitioner',
          specialization_ar: 'طبيب عام',
          education_en: 'MD General Medicine, Ain Shams University',
          education_ar: 'دكتوراه في الطب العام، جامعة عين شمس',
          experience_years: 20,
          phone: '+20 10 9012 3456',
          email: 'nadia.ibrahim@hospital.com',
          photo_url: null,
          is_available: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          schedules: [
            {
              id: 'sch-9',
              doctor_id: 'doc-6',
              day_of_week: 0,
              start_time: '08:00',
              end_time: '16:00',
              is_active: true,
              created_at: new Date().toISOString()
            },
            {
              id: 'sch-10',
              doctor_id: 'doc-6',
              day_of_week: 1,
              start_time: '08:00',
              end_time: '16:00',
              is_active: true,
              created_at: new Date().toISOString()
            },
            {
              id: 'sch-11',
              doctor_id: 'doc-6',
              day_of_week: 2,
              start_time: '08:00',
              end_time: '16:00',
              is_active: true,
              created_at: new Date().toISOString()
            }
          ],
          leaves: []
        }
      ];

      await this.saveLocalDepartments(sampleDepartments);
      await this.saveLocalDoctors(sampleDoctors);
      
      console.log('✅ Local database initialized with sample data');
      console.log(`📊 Departments: ${sampleDepartments.length}`);
      console.log(`👨‍⚕️ Doctors: ${sampleDoctors.length}`);
    } catch (error) {
      console.error('❌ Error initializing local data:', error);
    }
  }

  // Departments
  async getLocalDepartments(): Promise<Department[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DEPARTMENTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting local departments:', error);
      return [];
    }
  }

  async saveLocalDepartments(departments: Department[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DEPARTMENTS, JSON.stringify(departments));
      console.log('💾 Saved', departments.length, 'departments to local storage');
    } catch (error) {
      console.error('Error saving local departments:', error);
    }
  }

  async addLocalDepartment(department: Department): Promise<void> {
    try {
      const departments = await this.getLocalDepartments();
      departments.push(department);
      await this.saveLocalDepartments(departments);
      console.log('➕ Added department to local storage:', department.name_en);
    } catch (error) {
      console.error('Error adding local department:', error);
    }
  }

  // Doctors
  async getLocalDoctors(): Promise<Doctor[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DOCTORS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting local doctors:', error);
      return [];
    }
  }

  async saveLocalDoctors(doctors: Doctor[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DOCTORS, JSON.stringify(doctors));
      console.log('💾 Saved', doctors.length, 'doctors to local storage');
    } catch (error) {
      console.error('Error saving local doctors:', error);
    }
  }

  async addLocalDoctor(doctor: Doctor): Promise<void> {
    try {
      const doctors = await this.getLocalDoctors();
      doctors.push(doctor);
      await this.saveLocalDoctors(doctors);
      console.log('➕ Added doctor to local storage:', doctor.name_en);
    } catch (error) {
      console.error('Error adding local doctor:', error);
    }
  }

  async getLocalDoctorsByDepartment(departmentId: string): Promise<Doctor[]> {
    try {
      const doctors = await this.getLocalDoctors();
      const filtered = doctors.filter(doctor => doctor.department_id === departmentId);
      console.log('🔍 Found', filtered.length, 'doctors for department:', departmentId);
      return filtered;
    } catch (error) {
      console.error('Error getting local doctors by department:', error);
      return [];
    }
  }

  // Reports
  async getLocalReports(): Promise<MedicalReport[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.REPORTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting local reports:', error);
      return [];
    }
  }

  async saveLocalReports(reports: MedicalReport[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
      console.log('💾 Saved', reports.length, 'reports to local storage');
    } catch (error) {
      console.error('Error saving local reports:', error);
    }
  }

  async addLocalReport(report: MedicalReport): Promise<void> {
    try {
      const reports = await this.getLocalReports();
      reports.push(report);
      await this.saveLocalReports(reports);
      console.log('➕ Added report to local storage:', report.report_type);
    } catch (error) {
      console.error('Error adding local report:', error);
    }
  }

  async getLocalPatientReports(patientId: string): Promise<MedicalReport[]> {
    try {
      const reports = await this.getLocalReports();
      const filtered = reports.filter(report => report.patient_id === patientId);
      console.log('🔍 Found', filtered.length, 'reports for patient:', patientId);
      return filtered;
    } catch (error) {
      console.error('Error getting local patient reports:', error);
      return [];
    }
  }

  // Enhanced Pending Operations Management
  async addPendingOperation(operation: Omit<PendingOperation, 'id' | 'timestamp'>): Promise<void> {
    try {
      const operations = await this.getPendingOperations();
      const newOperation: PendingOperation = {
        ...operation,
        id: `pending_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now()
      };
      operations.push(newOperation);
      await AsyncStorage.setItem(STORAGE_KEYS.PENDING_OPERATIONS, JSON.stringify(operations));
      console.log('📤 Queued operation for sync:', operation.type, newOperation.id);
    } catch (error) {
      console.error('Error adding pending operation:', error);
    }
  }

  async getPendingOperations(): Promise<PendingOperation[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PENDING_OPERATIONS);
      const operations = data ? JSON.parse(data) : [];
      if (operations.length > 0) {
        console.log('📋 Found', operations.length, 'pending operations');
      }
      return operations;
    } catch (error) {
      console.error('Error getting pending operations:', error);
      return [];
    }
  }

  async removePendingOperation(operationId: string): Promise<void> {
    try {
      const operations = await this.getPendingOperations();
      const filtered = operations.filter(op => op.id !== operationId);
      await AsyncStorage.setItem(STORAGE_KEYS.PENDING_OPERATIONS, JSON.stringify(filtered));
      console.log('✅ Removed synced operation:', operationId);
    } catch (error) {
      console.error('Error removing pending operation:', error);
    }
  }

  // Sync Status Management
  async getLastSyncTime(): Promise<number> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_STATUS);
      return data ? parseInt(data) : 0;
    } catch (error) {
      console.error('Error getting last sync time:', error);
      return 0;
    }
  }

  async updateLastSyncTime(): Promise<void> {
    try {
      const now = Date.now();
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_STATUS, now.toString());
      console.log('🕒 Updated last sync time:', new Date(now).toLocaleString());
    } catch (error) {
      console.error('Error updating last sync time:', error);
    }
  }

  // Clear all local data (for testing/reset)
  async clearAllLocalData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.DEPARTMENTS,
        STORAGE_KEYS.DOCTORS,
        STORAGE_KEYS.REPORTS,
        STORAGE_KEYS.USERS,
        STORAGE_KEYS.SYNC_STATUS,
        STORAGE_KEYS.PENDING_OPERATIONS
      ]);
      console.log('🗑️ All local data cleared');
    } catch (error) {
      console.error('Error clearing local data:', error);
    }
  }

  // Get sync statistics
  async getSyncStats(): Promise<{
    departments: number;
    doctors: number;
    reports: number;
    pendingOperations: number;
    lastSyncTime: number;
  }> {
    try {
      const [departments, doctors, reports, pendingOps, lastSync] = await Promise.all([
        this.getLocalDepartments(),
        this.getLocalDoctors(),
        this.getLocalReports(),
        this.getPendingOperations(),
        this.getLastSyncTime()
      ]);

      return {
        departments: departments.length,
        doctors: doctors.length,
        reports: reports.length,
        pendingOperations: pendingOps.length,
        lastSyncTime: lastSync
      };
    } catch (error) {
      console.error('Error getting sync stats:', error);
      return {
        departments: 0,
        doctors: 0,
        reports: 0,
        pendingOperations: 0,
        lastSyncTime: 0
      };
    }
  }
}

export const localDatabaseService = new LocalDatabaseService();