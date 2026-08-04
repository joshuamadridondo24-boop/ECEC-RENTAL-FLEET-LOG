import { Language, VehicleStatus, MaintenanceStatus, ReleaseStatus, AccidentSeverity, AccidentStatus, ReturnCondition, FuelLevel } from '../types';

export const translations = {
  en: {
    // App Branding & Navigation
    appTitle: 'Fleet Logbook',
    appSubtitle: 'Rental Vehicle Operations Management',
    overview: 'Overview',
    vehicles: 'Vehicles',
    maintenance: 'Maintenance',
    releases: 'Vehicle Releases',
    returns: 'Returned Vehicles',
    accidents: 'Accidents',
    odometer: 'Odometer Logs',
    users: 'Users & Head Office',

    // User Roles & Management
    addUser: 'Register New Account',
    registerAdmin: 'Register Admin Account',
    shareHeadOffice: 'Share to Head Office',
    userRoleAdmin: 'Admin',
    userRoleHeadOffice: 'Head Office',
    userRoleManager: 'Fleet Manager',
    accessCode: 'Access Code',
    registeredBy: 'Registered By',
    sharePassTitle: 'Head Office Access Pass',
    copyCredentials: 'Copy Access Pass',
    credentialsCopied: 'Head office access credentials copied to clipboard!',
    activeUser: 'Active Account',
    switchAccount: 'Switch Account',
    loginTitle: 'Fleet Logbook Access Portal',
    loginSubtitle: 'Enter your Access Pass Code to sign in and view fleet records',
    enterAccessCode: 'Access Pass Code',
    accessCodePlaceholder: 'e.g. HO-5820 or ADM-9021',
    loginButton: 'Sign In to Portal',
    invalidAccessCode: 'Invalid Access Code. Please verify your code and try again.',
    logout: 'Sign Out',
    quickAccessTitle: 'Quick Demo Access Passes',
    loginSuccess: 'Successfully authenticated! Welcome to Fleet Logbook.',
    loggedOutSuccess: 'Signed out successfully.',

    // Language & Theme Toggles
    toggleLanguage: 'العربية',
    toggleThemeLight: 'Light Mode',
    toggleThemeDark: 'Dark Mode',
    languageName: 'English',

    // Split Flap & Overview Board
    fleetStatus: 'Fleet Status',
    totalVehicles: 'Total Vehicles',
    fleetActive: 'Fleet Active',
    maintenancePending: 'Maintenance Pending',
    activeReleases: 'Active Releases',
    totalReturned: 'Total Returned',
    goodCondition: 'In Good Condition',
    needsService: 'Service Required',
    accidentsReported: 'Accidents Reported',
    latestReadings: 'Latest Readings',
    liveMonitor: 'Live Operational Monitor',
    utilizationRate: 'Fleet Utilization',
    alertsTitle: 'Operational Alerts & Critical Notices',
    costSummary: 'Financial Overview & Expense Logs',
    totalMaintenanceCost: 'Total Maintenance Cost',
    totalAccidentCost: 'Total Accident Damage Cost',

    // Filters & Search
    allCompanies: 'All Companies',
    alJomaih: 'Al Jomaih',
    alJabr: 'Al Jabr',
    lumi: 'Lumi',
    searchPlaceholder: 'Search by plate, driver, make, model...',
    allStatuses: 'All Statuses',

    // Actions & Buttons
    addVehicle: 'Add Vehicle',
    addMaintenance: 'Add Maintenance Log',
    addRelease: 'Add Release Record',
    addReturn: 'Add Return Record',
    returnVehicle: 'Process Return',
    addAccident: 'Add Accident Report',
    addOdometer: 'Add Odometer Entry',
    exportPdf: 'Export PDF',
    exportFullReport: 'Export Full Report',
    exportBackup: 'Export Backup (JSON)',
    importBackup: 'Import Backup',
    resetData: 'Reset Sample Data',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save Changes',
    cancel: 'Cancel',
    close: 'Close',
    actions: 'Actions',

    // Table Headers & Labels
    plateNumber: 'Plate Number',
    company: 'Company',
    makeModel: 'Make & Model',
    year: 'Year',
    status: 'Status',
    driver: 'Assigned Driver',
    project: 'Project / Department',
    mobile: 'Mobile Number',
    releasedDate: 'Release Date',
    expectedReturn: 'Expected Return',
    actualReturn: 'Actual Return',
    returnDate: 'Return Date',
    returnedBy: 'Returned By (Driver)',
    receivedBy: 'Received By (Inspector)',
    odometerReading: 'Odometer at Return (KM)',
    fuelLevel: 'Fuel Level',
    condition: 'Vehicle Condition',
    maintenanceType: 'Service Type',
    provider: 'Service Provider / Garage',
    cost: 'Cost (SAR)',
    date: 'Date',
    severity: 'Severity',
    claimNo: 'Claim Number',
    location: 'Location',
    reading: 'Odometer Reading (KM)',
    recordedBy: 'Recorded By',
    notes: 'Notes / Remarks',
    description: 'Description',

    // Vehicle Statuses
    statusActive: 'Active',
    statusReleased: 'Released',
    statusInMaintenance: 'In Maintenance',
    statusInAccident: 'In Accident',
    statusRetired: 'Retired',

    // Maintenance Statuses & Types
    statusScheduled: 'Scheduled',
    statusInProgress: 'In Progress',
    statusCompleted: 'Completed',

    // Release Statuses
    statusOut: 'Active Out',
    statusReturned: 'Returned',

    // Return Conditions
    conditionExcellent: 'Excellent',
    conditionGood: 'Good',
    conditionNeedsService: 'Needs Service',
    conditionDamaged: 'Damaged',

    // Fuel Levels
    fuelFull: 'Full Tank',
    fuelThreeQuarters: '3/4 Tank',
    fuelHalf: '1/2 Tank',
    fuelOneQuarter: '1/4 Tank',
    fuelEmpty: 'Empty',

    // Accident Severities & Statuses
    severityMinor: 'Minor',
    severityModerate: 'Moderate',
    severityMajor: 'Major',
    statusReported: 'Reported',
    statusUnderRepair: 'Under Repair',
    statusClosed: 'Closed',

    // Modals Title
    modalTitleAdd: 'Add New Record',
    modalTitleEdit: 'Edit Record Details',
    selectVehicle: 'Select Vehicle',
    selectCompany: 'Select Company',
    selectStatus: 'Select Status',
    selectType: 'Select Service Type',
    selectSeverity: 'Select Severity',

    // Messages & Alerts
    noAlerts: 'All operational parameters normal. No active alerts.',
    noDataFound: 'No records match your filter criteria.',
    confirmDelete: 'Are you sure you want to delete this record? This action cannot be undone.',
    confirmReset: 'This will reset all fleet records to the default sample dataset. Proceed?',
    toastAdded: 'Record added successfully.',
    toastUpdated: 'Record updated successfully.',
    toastDeleted: 'Record deleted.',
    toastReturned: 'Vehicle returned and record logged successfully.',
    toastImported: 'Fleet data restored successfully.',
    toastInvalidFile: 'Invalid backup file format.',
    toastExported: 'Data exported successfully.',
    toastPdfExported: 'PDF report generated successfully.',
  },
  ar: {
    // App Branding & Navigation
    appTitle: 'سجل الأسطول',
    appSubtitle: 'إدارة عمليات وتأجير المركبات',
    overview: 'نظرة عامة',
    vehicles: 'المركبات',
    maintenance: 'الصيانة',
    releases: 'تسليم المركبات',
    returns: 'المركبات المرجعة',
    accidents: 'الحوادث',
    odometer: 'قراءات العداد',
    users: 'المستخدمين والمكتب الرئيسي',

    // User Roles & Management
    addUser: 'تسجيل حساب جديد',
    registerAdmin: 'تسجيل حساب مدير النظام',
    shareHeadOffice: 'مشاركة مع المكتب الرئيسي',
    userRoleAdmin: 'مدير النظام',
    userRoleHeadOffice: 'المكتب الرئيسي',
    userRoleManager: 'مدير الأسطول',
    accessCode: 'رمز الوصول',
    registeredBy: 'مسجل بواسطة',
    sharePassTitle: 'بطاقة وصول المكتب الرئيسي',
    copyCredentials: 'نسخ تصريح الوصول',
    credentialsCopied: 'تم نسخ بيانات وصول المكتب الرئيسي إلى الحافظة!',
    activeUser: 'الحساب النشط',
    switchAccount: 'تبديل الحساب',
    loginTitle: 'بوابة تسجيل الدخول - سجل الأسطول',
    loginSubtitle: 'أدخل رمز الوصول الخاص بك لتسجيل الدخول واستعراض بيانات الأسطول',
    enterAccessCode: 'رمز الوصول',
    accessCodePlaceholder: 'مثل HO-5820 أو ADM-9021',
    loginButton: 'تسجيل الدخول للنظام',
    invalidAccessCode: 'رمز الوصول غير صحيح. يرجى التحقق وإعادة المحاولة.',
    logout: 'تسجيل الخروج',
    quickAccessTitle: 'بطاقات الوصول السريع للتجربة',
    loginSuccess: 'تم تسجيل الدخول بنجاح! مرحباً بك في سجل الأسطول.',
    loggedOutSuccess: 'تم تسجيل الخروج بنجاح.',

    // Language & Theme Toggles
    toggleLanguage: 'English',
    toggleThemeLight: 'الوضع الفاتح',
    toggleThemeDark: 'الوضع الداكن',
    languageName: 'العربية',

    // Split Flap & Overview Board
    fleetStatus: 'حالة الأسطول',
    totalVehicles: 'إجمالي المركبات',
    fleetActive: 'المركبات النشطة',
    maintenancePending: 'صيانة معلقة',
    activeReleases: 'التسليمات النشطة',
    totalReturned: 'إجمالي المرجعة',
    goodCondition: 'بحالة جيدة / ممتازة',
    needsService: 'تحتاج صيانة',
    accidentsReported: 'الحوادث المسجلة',
    latestReadings: 'أحدث القراءات',
    liveMonitor: 'مراقب العمليات المباشر',
    utilizationRate: 'نسبة استغلال الأسطول',
    alertsTitle: 'التنبيهات التشغيلية والإشعارات الهامة',
    costSummary: 'الملخص المالي وسجل المصروفات',
    totalMaintenanceCost: 'إجمالي تكاليف الصيانة',
    totalAccidentCost: 'إجمالي أضرار الحوادث',

    // Filters & Search
    allCompanies: 'جميع الشركات',
    alJomaih: 'الجميح',
    alJabr: 'الجبر',
    lumi: 'لومي',
    searchPlaceholder: 'بحث برقم اللوحة، السائق، الماركة...',
    allStatuses: 'جميع الحالات',

    // Actions & Buttons
    addVehicle: 'إضافة مركبة',
    addMaintenance: 'إضافة سجل صيانة',
    addRelease: 'إضافة تسليم مركبة',
    addReturn: 'تسجيل إرجاع مركبة',
    returnVehicle: 'إرجاع المركبة',
    addAccident: 'إضافة بلاغ حادث',
    addOdometer: 'إضافة قراءة عداد',
    exportPdf: 'تصدير PDF',
    exportFullReport: 'تصدير التقرير الكامل',
    exportBackup: 'تصدير نسخة احتياطية (JSON)',
    importBackup: 'استيراد نسخة احتياطية',
    resetData: 'إعادة تعيين البيانات',
    edit: 'تعديل',
    delete: 'حذف',
    save: 'حفظ التغييرات',
    cancel: 'إلغاء',
    close: 'إغلاق',
    actions: 'الإجراءات',

    // Table Headers & Labels
    plateNumber: 'رقم اللوحة',
    company: 'الشركة',
    makeModel: 'الماركة والموديل',
    year: 'السنة',
    status: 'الحالة',
    driver: 'السائق المعين',
    project: 'المشروع / القسم',
    mobile: 'رقم الجوال',
    releasedDate: 'تاريخ التسليم',
    expectedReturn: 'تاريخ الإرجاع المتوقع',
    actualReturn: 'تاريخ الإرجاع الفعلي',
    returnDate: 'تاريخ الإرجاع',
    returnedBy: 'تم الإرجاع بواسطة (السائق)',
    receivedBy: 'المستلم (الفاحص)',
    odometerReading: 'عداد المسافات عند الإرجاع (كم)',
    fuelLevel: 'مستوى الوقود',
    condition: 'حالة المركبة',
    maintenanceType: 'نوع الخدمة',
    provider: 'مركز الخدمة / الورشة',
    cost: 'التكلفة (ر.س)',
    date: 'التاريخ',
    severity: 'درجة الجسامة',
    claimNo: 'رقم المطالبة',
    location: 'الموقع',
    reading: 'قراءة العداد (كم)',
    recordedBy: 'تم التسجيل بواسطة',
    notes: 'ملاحظات',
    description: 'الوصف',

    // Vehicle Statuses
    statusActive: 'نشطة',
    statusReleased: 'مستلمة',
    statusInMaintenance: 'في الصيانة',
    statusInAccident: 'في حادث',
    statusRetired: 'خارج الخدمة',

    // Maintenance Statuses & Types
    statusScheduled: 'مجدولة',
    statusInProgress: 'قيد التنفيذ',
    statusCompleted: 'مكتملة',

    // Release Statuses
    statusOut: 'تسليم نشط',
    statusReturned: 'تم الإرجاع',

    // Return Conditions
    conditionExcellent: 'ممتازة',
    conditionGood: 'جيدة',
    conditionNeedsService: 'تحتاج صيانة',
    conditionDamaged: 'بها أضرار',

    // Fuel Levels
    fuelFull: 'خزان ممتلئ',
    fuelThreeQuarters: '¾ الخزان',
    fuelHalf: '½ الخزان',
    fuelOneQuarter: '¼ الخزان',
    fuelEmpty: 'فارغ',

    // Accident Severities & Statuses
    severityMinor: 'طفيف',
    severityModerate: 'متوسط',
    severityMajor: 'جسيم',
    statusReported: 'تم الإبلاغ',
    statusUnderRepair: 'قيد الإصلاح',
    statusClosed: 'مغلق',

    // Modals Title
    modalTitleAdd: 'إضافة سجل جديد',
    modalTitleEdit: 'تعديل تفاصيل السجل',
    selectVehicle: 'اختر المركبة',
    selectCompany: 'اختر الشركة',
    selectStatus: 'اختر الحالة',
    selectType: 'اختر نوع الخدمة',
    selectSeverity: 'اختر درجة الجسامة',

    // Messages & Alerts
    noAlerts: 'جميع المؤشرات التشغيلية طبيعية. لا توجد تنبيهات نشطة.',
    noDataFound: 'لا توجد سجلات تطابق معايير البحث.',
    confirmDelete: 'هل أنت تأكد من رغبتك في حذف هذا السجل؟ لا يمكن التراجع عن هذا الإجراء.',
    confirmReset: 'سيؤدي هذا إلى إعادة جميع سجلات الأسطول إلى البيانات الأولية. هل تريد المتابعة؟',
    toastAdded: 'تمت إضافة السجل بنجاح.',
    toastUpdated: 'تم تحديث السجل بنجاح.',
    toastDeleted: 'تم حذف السجل بنجاح.',
    toastReturned: 'تم تسجيل إرجاع المركبة بنجاح.',
    toastImported: 'تمت استعادة بيانات الأسطول بنجاح.',
    toastInvalidFile: 'صيغة ملف النسخة الاحتياطية غير صالحة.',
    toastExported: 'تم تصدير البيانات بنجاح.',
    toastPdfExported: 'تم تصدير تقرير PDF بنجاح.',
  },
};

export type TranslationKey = keyof typeof translations.en;

export function t(key: TranslationKey, lang: Language): string {
  return translations[lang]?.[key] || translations.en[key] || key;
}

// Helpers to format status in localized language
export function translateVehicleStatus(status: VehicleStatus, lang: Language): string {
  const map: Record<VehicleStatus, TranslationKey> = {
    Active: 'statusActive',
    Released: 'statusReleased',
    'In Maintenance': 'statusInMaintenance',
    'In Accident': 'statusInAccident',
    Retired: 'statusRetired',
  };
  return t(map[status], lang);
}

export function translateMaintenanceStatus(status: MaintenanceStatus, lang: Language): string {
  const map: Record<MaintenanceStatus, TranslationKey> = {
    Scheduled: 'statusScheduled',
    'In Progress': 'statusInProgress',
    Completed: 'statusCompleted',
  };
  return t(map[status], lang);
}

export function translateReleaseStatus(status: ReleaseStatus, lang: Language): string {
  const map: Record<ReleaseStatus, TranslationKey> = {
    Out: 'statusOut',
    Returned: 'statusReturned',
  };
  return t(map[status], lang);
}

export function translateReturnCondition(condition: ReturnCondition, lang: Language): string {
  const map: Record<ReturnCondition, TranslationKey> = {
    Excellent: 'conditionExcellent',
    Good: 'conditionGood',
    'Needs Service': 'conditionNeedsService',
    Damaged: 'conditionDamaged',
  };
  return t(map[condition], lang);
}

export function translateFuelLevel(fuel: FuelLevel, lang: Language): string {
  const map: Record<FuelLevel, TranslationKey> = {
    Full: 'fuelFull',
    '3/4': 'fuelThreeQuarters',
    '1/2': 'fuelHalf',
    '1/4': 'fuelOneQuarter',
    Empty: 'fuelEmpty',
  };
  return t(map[fuel], lang);
}

export function translateAccidentSeverity(severity: AccidentSeverity, lang: Language): string {
  const map: Record<AccidentSeverity, TranslationKey> = {
    Minor: 'severityMinor',
    Moderate: 'severityModerate',
    Major: 'severityMajor',
  };
  return t(map[severity], lang);
}

export function translateAccidentStatus(status: AccidentStatus, lang: Language): string {
  const map: Record<AccidentStatus, TranslationKey> = {
    Reported: 'statusReported',
    'Under Repair': 'statusUnderRepair',
    Closed: 'statusClosed',
  };
  return t(map[status], lang);
}

export function translateCompany(company: string, lang: Language): string {
  if (company === 'Al Jomaih') return t('alJomaih', lang);
  if (company === 'Al Jabr') return t('alJabr', lang);
  if (company === 'Lumi') return t('lumi', lang);
  if (company === 'All') return t('allCompanies', lang);
  return company;
}
