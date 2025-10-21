export interface UserProfile {
  id: string;
  email: string;
  display_name: string;
  mobile: string;
  hospital_register_number?: string;
  role: 'admin' | 'patient';
  language: 'english' | 'arabic';
  theme: 'light' | 'dark';
  email_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  name_en: string;
  name_ar: string;
  description_en?: string;
  description_ar?: string;
  icon?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Doctor {
  id: string;
  name_en: string;
  name_ar: string;
  department_id: string;
  specialization_en: string;
  specialization_ar: string;
  education_en?: string;
  education_ar?: string;
  experience_years?: number;
  phone?: string;
  email?: string;
  photo_url?: string;
  is_available: boolean;
  created_at: string;
  updated_at: string;
  department?: Department;
  schedules?: DoctorSchedule[];
  leaves?: DoctorLeave[];
}

export interface DoctorSchedule {
  id: string;
  doctor_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
  created_at: string;
}

export interface DoctorLeave {
  id: string;
  doctor_id: string;
  leave_type: 'annual' | 'emergency' | 'sick';
  start_date: string;
  end_date: string;
  reason?: string;
  is_approved: boolean;
  created_at: string;
}

export interface MedicalReport {
  id: string;
  patient_id: string;
  doctor_id: string;
  report_date: string;
  report_type: string;
  status: 'pending' | 'completed' | 'cancelled';
  notes?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  doctor?: Doctor;
  patient?: UserProfile;
  items?: ReportItem[];
}

export interface ReportItem {
  id: string;
  report_id: string;
  test_name: string;
  result_value?: string;
  normal_range?: string;
  unit?: string;
  status?: 'normal' | 'high' | 'low' | 'critical';
  notes?: string;
  created_at: string;
}

export interface AppSettings {
  id: string;
  setting_key: string;
  setting_value: string;
  description?: string;
  updated_by?: string;
  updated_at: string;
}

export interface RegisterData {
  email: string;
  password: string;
  confirmPassword: string;
  display_name: string;
  mobile: string;
  hospital_register_number: string;
}