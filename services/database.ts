import { supabase } from './supabase';
import { Department, Doctor, MedicalReport, ReportItem, DoctorSchedule } from './types';
import NetInfo from '@react-native-community/netinfo';

// Event emitter for data changes
class DataEventEmitter {
  private listeners: { [key: string]: (() => void)[] } = {};

  emit(event: string) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback());
    }
  }

  on(event: string, callback: () => void) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: () => void) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }
}

class DatabaseService {
  private isOnline = true;
  private dataEmitter = new DataEventEmitter();
  private cache = {
    departments: [] as Department[],
    doctors: [] as Doctor[],
    lastUpdate: 0
  };

  constructor() {
    // Monitor network connectivity
    NetInfo.addEventListener(state => {
      this.isOnline = state.isConnected ?? false;
      console.log('🌐 Network status:', this.isOnline ? 'ONLINE' : 'OFFLINE');
      
      if (this.isOnline) {
        this.refreshAllData();
      }
    });
    
    // Get initial network state
    NetInfo.fetch().then(state => {
      this.isOnline = state.isConnected ?? false;
      console.log('🌐 Initial network state:', this.isOnline ? 'ONLINE' : 'OFFLINE');
    });
  }

  // Event listener methods
  onDepartmentsChange(callback: () => void) {
    this.dataEmitter.on('departments_changed', callback);
  }

  onDoctorsChange(callback: () => void) {
    this.dataEmitter.on('doctors_changed', callback);
  }

  offDepartmentsChange(callback: () => void) {
    this.dataEmitter.off('departments_changed', callback);
  }

  offDoctorsChange(callback: () => void) {
    this.dataEmitter.off('doctors_changed', callback);
  }

  // Refresh all data
  async refreshAllData() {
    try {
      console.log('🔄 Refreshing all data...');
      await Promise.all([
        this.getDepartments(),
        this.getAllDoctors()
      ]);
      console.log('✅ All data refreshed');
    } catch (error) {
      console.error('❌ Error refreshing data:', error);
    }
  }

  // Initialize - online mode only
  async initializeDatabase() {
    console.log('📱 Database initialized (online-first mode)');
    await this.refreshAllData();
  }

  // Network status check
  isCurrentlyOnline(): boolean {
    return this.isOnline;
  }

  // Departments - Direct Supabase with caching
  async getDepartments(): Promise<Department[]> {
    try {
      console.log('📥 Loading departments from Supabase...');
      
      const { data, error } = await supabase
        .from('departments')
        .select('*')
        .eq('is_active', true)
        .order('name_en');

      if (error) {
        console.error('❌ Error loading departments:', error);
        throw error;
      }

      console.log('✅ Departments loaded from Supabase:', data?.length || 0);
      this.cache.departments = data || [];
      this.cache.lastUpdate = Date.now();
      return data || [];
    } catch (error) {
      console.error('❌ Error loading departments:', error);
      // Return cached data if available
      if (this.cache.departments.length > 0) {
        console.log('📋 Returning cached departments');
        return this.cache.departments;
      }
      throw error;
    }
  }

  async createDepartment(department: Omit<Department, 'id' | 'created_at' | 'updated_at'>) {
    try {
      console.log('🏥 Creating department in Supabase:', department.name_en);
      
      const { data, error } = await supabase
        .from('departments')
        .insert({
          name_en: department.name_en,
          name_ar: department.name_ar,
          description_en: department.description_en || null,
          description_ar: department.description_ar || null,
          icon: department.icon || null,
          is_active: department.is_active
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Supabase error:', error);
        throw error;
      }

      console.log('✅ Department created successfully in Supabase:', data.name_en);
      
      // Refresh departments data and notify listeners
      await this.getDepartments();
      this.dataEmitter.emit('departments_changed');
      
      return { 
        data, 
        error: null, 
        source: 'online',
        message: 'Department created successfully!' 
      };
    } catch (error) {
      console.error('❌ Create department error:', error);
      return { 
        data: null, 
        error, 
        source: 'error', 
        message: 'Failed to create department: ' + error.message 
      };
    }
  }

  // Doctors - Direct Supabase with caching
  async getDoctorsByDepartment(departmentId: string): Promise<Doctor[]> {
    try {
      console.log('👨‍⚕️ Loading doctors for department from Supabase:', departmentId);
      
      const { data: doctors, error: doctorsError } = await supabase
        .from('doctors')
        .select(`
          *,
          department:departments(*),
          schedules:doctor_schedules(*),
          leaves:doctor_leaves(*)
        `)
        .eq('department_id', departmentId)
        .eq('is_available', true)
        .order('name_en');

      if (doctorsError) {
        console.error('❌ Error loading doctors:', doctorsError);
        throw doctorsError;
      }

      console.log('✅ Doctors loaded from Supabase:', doctors?.length || 0);
      return doctors || [];
    } catch (error) {
      console.error('❌ Error loading doctors:', error);
      throw error;
    }
  }

  async getAllDoctors(): Promise<Doctor[]> {
    try {
      console.log('📡 Loading all doctors from Supabase...');
      
      const { data: doctors, error: doctorsError } = await supabase
        .from('doctors')
        .select(`
          *,
          department:departments(*),
          schedules:doctor_schedules(*),
          leaves:doctor_leaves(*)
        `)
        .eq('is_available', true)
        .order('name_en');

      if (doctorsError) {
        console.error('❌ Error loading doctors:', doctorsError);
        throw doctorsError;
      }

      console.log('✅ All doctors loaded from Supabase:', doctors?.length || 0);
      this.cache.doctors = doctors || [];
      return doctors || [];
    } catch (error) {
      console.error('❌ Error loading all doctors:', error);
      // Return cached data if available
      if (this.cache.doctors.length > 0) {
        console.log('📋 Returning cached doctors');
        return this.cache.doctors;
      }
      throw error;
    }
  }

  async getAllDoctorsForAdmin(): Promise<Doctor[]> {
    try {
      console.log('👨‍⚕️ Loading all doctors for admin from Supabase (including unavailable)...');
      
      const { data: doctors, error: doctorsError } = await supabase
        .from('doctors')
        .select(`
          *,
          department:departments(*),
          schedules:doctor_schedules(*),
          leaves:doctor_leaves(*)
        `)
        .order('name_en');

      if (doctorsError) {
        console.error('❌ Error loading doctors for admin:', doctorsError);
        throw doctorsError;
      }

      console.log('✅ All doctors loaded for admin from Supabase:', doctors?.length || 0);
      return doctors || [];
    } catch (error) {
      console.error('❌ Error loading all doctors for admin:', error);
      throw error;
    }
  }

  async getDoctorById(doctorId: string): Promise<Doctor | null> {
    try {
      console.log('👨‍⚕️ Loading doctor by ID from Supabase:', doctorId);
      
      const { data: doctor, error } = await supabase
        .from('doctors')
        .select(`
          *,
          department:departments(*),
          schedules:doctor_schedules(*),
          leaves:doctor_leaves(*)
        `)
        .eq('id', doctorId)
        .single();

      if (error) {
        console.error('❌ Error loading doctor:', error);
        return null;
      }

      console.log('✅ Doctor loaded from Supabase:', doctor?.name_en);
      return doctor;
    } catch (error) {
      console.error('❌ Error loading doctor by ID:', error);
      return null;
    }
  }

  async createDoctor(doctor: Omit<Doctor, 'id' | 'created_at' | 'updated_at' | 'department' | 'schedules' | 'leaves'>) {
    try {
      console.log('👨‍⚕️ Creating doctor in Supabase:', doctor.name_en);
      
      const doctorData = {
        name_en: doctor.name_en,
        name_ar: doctor.name_ar,
        department_id: doctor.department_id,
        specialization_en: doctor.specialization_en,
        specialization_ar: doctor.specialization_ar || '',
        education_en: doctor.education_en || null,
        education_ar: doctor.education_ar || null,
        experience_years: doctor.experience_years || null,
        phone: doctor.phone || null,
        email: doctor.email || null,
        photo_url: doctor.photo_url || null,
        is_available: doctor.is_available
      };

      console.log('📤 Sending to Supabase:', doctorData);

      const { data, error } = await supabase
        .from('doctors')
        .insert(doctorData)
        .select()
        .single();

      if (error) {
        console.error('❌ Supabase error:', error);
        throw error;
      }

      console.log('✅ Doctor created successfully in Supabase:', data.name_en);
      
      // Refresh doctors data and notify listeners
      await this.getAllDoctors();
      this.dataEmitter.emit('doctors_changed');
      
      return { 
        data: {
          ...data,
          schedules: [],
          leaves: []
        }, 
        error: null, 
        source: 'online',
        message: 'Doctor created successfully!' 
      };
    } catch (error) {
      console.error('❌ Create doctor error:', error);
      return { 
        data: null, 
        error, 
        source: 'error', 
        message: 'Failed to create doctor: ' + error.message 
      };
    }
  }

  async updateDoctor(doctorId: string, updates: Partial<Doctor>) {
    try {
      console.log('👨‍⚕️ Updating doctor in Supabase:', doctorId);
      
      const { data, error } = await supabase
        .from('doctors')
        .update({
          name_en: updates.name_en,
          name_ar: updates.name_ar,
          department_id: updates.department_id,
          specialization_en: updates.specialization_en,
          specialization_ar: updates.specialization_ar,
          education_en: updates.education_en,
          education_ar: updates.education_ar,
          experience_years: updates.experience_years,
          phone: updates.phone,
          email: updates.email,
          photo_url: updates.photo_url,
          is_available: updates.is_available,
          updated_at: new Date().toISOString()
        })
        .eq('id', doctorId)
        .select()
        .single();

      if (error) {
        console.error('❌ Error updating doctor:', error);
        throw error;
      }

      console.log('✅ Doctor updated successfully in Supabase');
      
      // Refresh doctors data and notify listeners
      await this.getAllDoctors();
      this.dataEmitter.emit('doctors_changed');
      
      return { 
        data, 
        error: null, 
        source: 'online',
        message: 'Doctor updated successfully!' 
      };
    } catch (error) {
      console.error('❌ Update doctor error:', error);
      return { 
        data: null, 
        error, 
        source: 'error', 
        message: 'Failed to update doctor: ' + error.message 
      };
    }
  }

  // Doctor Schedules Management
  async createDoctorSchedule(schedule: Omit<DoctorSchedule, 'id' | 'created_at'>) {
    try {
      console.log('📅 Creating doctor schedule in Supabase:', schedule.doctor_id);
      
      const { data, error } = await supabase
        .from('doctor_schedules')
        .insert(schedule)
        .select()
        .single();

      if (error) {
        console.error('❌ Error creating schedule:', error);
        throw error;
      }

      console.log('✅ Doctor schedule created successfully');
      
      // Refresh doctors data and notify listeners
      await this.getAllDoctors();
      this.dataEmitter.emit('doctors_changed');
      
      return { data, error: null };
    } catch (error) {
      console.error('❌ Create schedule error:', error);
      return { data: null, error };
    }
  }

  async updateDoctorSchedule(scheduleId: string, updates: Partial<DoctorSchedule>) {
    try {
      console.log('📅 Updating doctor schedule in Supabase:', scheduleId);
      
      const { data, error } = await supabase
        .from('doctor_schedules')
        .update(updates)
        .eq('id', scheduleId)
        .select()
        .single();

      if (error) {
        console.error('❌ Error updating schedule:', error);
        throw error;
      }

      console.log('✅ Doctor schedule updated successfully');
      
      // Refresh doctors data and notify listeners
      await this.getAllDoctors();
      this.dataEmitter.emit('doctors_changed');
      
      return { data, error: null };
    } catch (error) {
      console.error('❌ Update schedule error:', error);
      return { data: null, error };
    }
  }

  async deleteDoctorSchedule(scheduleId: string) {
    try {
      console.log('📅 Deleting doctor schedule in Supabase:', scheduleId);
      
      const { error } = await supabase
        .from('doctor_schedules')
        .delete()
        .eq('id', scheduleId);

      if (error) {
        console.error('❌ Error deleting schedule:', error);
        throw error;
      }

      console.log('✅ Doctor schedule deleted successfully');
      
      // Refresh doctors data and notify listeners
      await this.getAllDoctors();
      this.dataEmitter.emit('doctors_changed');
      
      return { error: null };
    } catch (error) {
      console.error('❌ Delete schedule error:', error);
      return { error };
    }
  }

  async createMultipleSchedules(doctorId: string, schedules: Array<Omit<DoctorSchedule, 'id' | 'doctor_id' | 'created_at'>>) {
    try {
      console.log('📅 Creating multiple schedules for doctor:', doctorId);
      
      const schedulesWithDoctor = schedules.map(schedule => ({
        ...schedule,
        doctor_id: doctorId
      }));

      const { data, error } = await supabase
        .from('doctor_schedules')
        .insert(schedulesWithDoctor)
        .select();

      if (error) {
        console.error('❌ Error creating schedules:', error);
        throw error;
      }

      console.log('✅ Multiple schedules created successfully');
      
      // Refresh doctors data and notify listeners
      await this.getAllDoctors();
      this.dataEmitter.emit('doctors_changed');
      
      return { data, error: null };
    } catch (error) {
      console.error('❌ Create multiple schedules error:', error);
      return { data: null, error };
    }
  }

  // Medical Reports - Direct Supabase
  async getPatientReports(patientId: string): Promise<MedicalReport[]> {
    try {
      console.log('📋 Loading reports for patient from Supabase:', patientId);
      
      const { data, error } = await supabase
        .from('medical_reports')
        .select(`
          *,
          doctor:doctors(*),
          items:report_items(*)
        `)
        .eq('patient_id', patientId)
        .order('report_date', { ascending: false });

      if (error) {
        console.error('❌ Error loading reports:', error);
        throw error;
      }

      console.log('✅ Patient reports loaded from Supabase:', data?.length || 0);
      return data || [];
    } catch (error) {
      console.error('❌ Get patient reports error:', error);
      return [];
    }
  }

  async createMedicalReport(report: Omit<MedicalReport, 'id' | 'created_at' | 'updated_at'>) {
    try {
      console.log('📋 Creating medical report in Supabase...');
      
      const { data, error } = await supabase
        .from('medical_reports')
        .insert(report)
        .select()
        .single();

      if (error) {
        console.error('❌ Error creating report:', error);
        throw error;
      }

      console.log('✅ Report created successfully in Supabase');
      return { 
        data, 
        error: null, 
        source: 'online',
        message: 'Medical report created successfully!' 
      };
    } catch (error) {
      console.error('❌ Create medical report error:', error);
      return { 
        data: null, 
        error, 
        source: 'error', 
        message: 'Failed to create medical report: ' + error.message 
      };
    }
  }

  async addReportItems(reportId: string, items: Omit<ReportItem, 'id' | 'report_id' | 'created_at'>[]) {
    try {
      const itemsWithReportId = items.map(item => ({
        ...item,
        report_id: reportId
      }));

      const { data, error } = await supabase
        .from('report_items')
        .insert(itemsWithReportId)
        .select();

      if (error) {
        console.error('❌ Error adding report items:', error);
        throw error;
      }

      console.log('✅ Report items added successfully');
      return { data, error: null };
    } catch (error) {
      console.error('❌ Add report items error:', error);
      return { data: null, error };
    }
  }

  // Get sync statistics for admin
  async getSyncStats() {
    try {
      const [departments, doctors, reports] = await Promise.all([
        this.getDepartments(),
        this.getAllDoctors(),
        supabase.from('medical_reports').select('id').then(({ data }) => data || [])
      ]);

      return {
        departments: departments.length,
        doctors: doctors.length,
        reports: reports.length,
        pendingOperations: 0, // No offline operations in online-first mode
        lastSyncTime: Date.now()
      };
    } catch (error) {
      console.error('❌ Error getting sync stats:', error);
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

export const databaseService = new DatabaseService();