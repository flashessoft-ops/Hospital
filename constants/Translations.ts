export const translations = {
  english: {
    // Auth
    login: 'Login',
    register: 'Register',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    displayName: 'Display Name',
    mobile: 'Mobile Number',
    hospitalRegNumber: 'Hospital Registration Number',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    signOut: 'Sign Out',
    
    // Navigation
    home: 'Home',
    reports: 'Reports',
    settings: 'Settings',
    doctors: 'Doctors',
    departments: 'Departments',
    
    // Common
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    cancel: 'Cancel',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    add: 'Add',
    search: 'Search',
    filter: 'Filter',
    share: 'Share',
    
    // Doctor Info
    experience: 'Experience',
    years: 'Years',
    education: 'Education',
    specialization: 'Specialization',
    availability: 'Availability',
    schedule: 'Schedule',
    available: 'Available',
    unavailable: 'Unavailable',
    onLeave: 'On Leave',
    
    // Reports
    medicalReports: 'Medical Reports',
    reportDate: 'Report Date',
    reportType: 'Report Type',
    testResults: 'Test Results',
    normalRange: 'Normal Range',
    status: 'Status',
    normal: 'Normal',
    high: 'High',
    low: 'Low',
    critical: 'Critical',
    
    // Settings
    language: 'Language',
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    appInfo: 'App Information',
    profile: 'Profile',
    
    // Admin
    adminPanel: 'Admin Panel',
    manageDoctors: 'Manage Doctors',
    manageDepartments: 'Manage Departments',
    addDoctor: 'Add Doctor',
    addDepartment: 'Add Department',
    addReport: 'Add Report',
    
    // Days
    sunday: 'Sunday',
    monday: 'Monday',
    tuesday: 'Tuesday',
    wednesday: 'Wednesday',
    thursday: 'Thursday',
    friday: 'Friday',
    saturday: 'Saturday',
    
    // Welcome
    welcomeTitle: 'Welcome to Hospital Management System',
    welcomeSubtitle: 'Access medical information and reports',
    
    // Messages
    loginRequired: 'Please login to view reports',
    noReports: 'No medical reports available',
    noDoctors: 'No doctors available',
    loginSuccess: 'Login successful',
    registrationSuccess: 'Registration successful! Please check your email.',
    profileUpdated: 'Profile updated successfully',
  },
  
  arabic: {
    // Auth
    login: 'تسجيل الدخول',
    register: 'تسجيل جديد',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    confirmPassword: 'تأكيد كلمة المرور',
    displayName: 'الاسم المعروض',
    mobile: 'رقم الهاتف',
    hospitalRegNumber: 'رقم التسجيل بالمستشفى',
    signIn: 'دخول',
    signUp: 'تسجيل',
    signOut: 'خروج',
    
    // Navigation
    home: 'الرئيسية',
    reports: 'التقارير',
    settings: 'الإعدادات',
    doctors: 'الأطباء',
    departments: 'الأقسام',
    
    // Common
    loading: 'جاري التحميل...',
    error: 'خطأ',
    success: 'نجح',
    cancel: 'إلغاء',
    save: 'حفظ',
    edit: 'تعديل',
    delete: 'حذف',
    add: 'إضافة',
    search: 'بحث',
    filter: 'تصفية',
    share: 'مشاركة',
    
    // Doctor Info
    experience: 'الخبرة',
    years: 'سنوات',
    education: 'التعليم',
    specialization: 'التخصص',
    availability: 'التوفر',
    schedule: 'الجدول',
    available: 'متاح',
    unavailable: 'غير متاح',
    onLeave: 'في إجازة',
    
    // Reports
    medicalReports: 'التقارير الطبية',
    reportDate: 'تاريخ التقرير',
    reportType: 'نوع التقرير',
    testResults: 'نتائج الفحص',
    normalRange: 'المعدل الطبيعي',
    status: 'الحالة',
    normal: 'طبيعي',
    high: 'مرتفع',
    low: 'منخفض',
    critical: 'حرج',
    
    // Settings
    language: 'اللغة',
    theme: 'المظهر',
    light: 'فاتح',
    dark: 'داكن',
    appInfo: 'معلومات التطبيق',
    profile: 'الملف الشخصي',
    
    // Admin
    adminPanel: 'لوحة الإدارة',
    manageDoctors: 'إدارة الأطباء',
    manageDepartments: 'إدارة الأقسام',
    addDoctor: 'إضافة طبيب',
    addDepartment: 'إضافة قسم',
    addReport: 'إضافة تقرير',
    
    // Days
    sunday: 'الأحد',
    monday: 'الاثنين',
    tuesday: 'الثلاثاء',
    wednesday: 'الأربعاء',
    thursday: 'الخميس',
    friday: 'الجمعة',
    saturday: 'السبت',
    
    // Welcome
    welcomeTitle: 'مرحباً بك في نظام إدارة المستشفى',
    welcomeSubtitle: 'الوصول إلى المعلومات والتقارير الطبية',
    
    // Messages
    loginRequired: 'يرجى تسجيل الدخول لعرض التقارير',
    noReports: 'لا توجد تقارير طبية متاحة',
    noDoctors: 'لا يوجد أطباء متاحون',
    loginSuccess: 'تم تسجيل الدخول بنجاح',
    registrationSuccess: 'تم التسجيل بنجاح! يرجى التحقق من بريدك الإلكتروني.',
    profileUpdated: 'تم تحديث الملف الشخصي بنجاح',
  }
};

export type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.english;