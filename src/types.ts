export type Language = 'en' | 'ar';
export type Theme = 'dark' | 'light';

export type Company = 'Al Jomaih' | 'Al Jabr' | 'Lumi';

export const COMPANIES: Company[] = ['Al Jomaih', 'Al Jabr', 'Lumi'];

export const COMPANY_COLORS: Record<Company, string> = {
  'Al Jomaih': '#4FA3D1',
  'Al Jabr': '#52C97A',
  'Lumi': '#B47EE5',
};

export type VehicleStatus = 'Active' | 'Released' | 'In Maintenance' | 'In Accident' | 'Retired';
export type MaintenanceStatus = 'Scheduled' | 'In Progress' | 'Completed';
export type MaintenanceType = 'Oil change' | 'Tire service' | 'Brake service' | 'General service' | 'Inspection' | 'Body/paint' | 'Other';
export type ReleaseStatus = 'Out' | 'Returned';
export type AccidentSeverity = 'Minor' | 'Moderate' | 'Major';
export type AccidentStatus = 'Reported' | 'Under Repair' | 'Closed';

export type ReturnCondition = 'Excellent' | 'Good' | 'Needs Service' | 'Damaged';
export type FuelLevel = 'Full' | '3/4' | '1/2' | '1/4' | 'Empty';

export type UserRole = 'admin' | 'headoffice' | 'manager';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  accessCode?: string;
  createdAt: string;
  registeredBy?: string;
}

export interface Vehicle {
  id: string;
  plate: string;
  company: Company;
  employeeName?: string;
  projectName?: string;
  make: string;
  model: string;
  year?: number | string;
  mobileNo?: string;
  releasedDate?: string;
  status: VehicleStatus;
  notes?: string;
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  date: string;
  type: MaintenanceType;
  description?: string;
  cost?: number | string;
  provider?: string;
  nextDue?: string;
  status: MaintenanceStatus;
}

export interface ReleaseRecord {
  id: string;
  vehicleId: string;
  releasedTo: string;
  department?: string;
  purpose?: string;
  releaseDate: string;
  expectedReturn?: string;
  actualReturn?: string;
  status: ReleaseStatus;
}

export interface ReturnRecord {
  id: string;
  releaseId?: string;
  vehicleId: string;
  returnedBy: string;
  department?: string;
  returnDate: string;
  odometerReading?: number | string;
  fuelLevel?: FuelLevel;
  condition?: ReturnCondition;
  receivedBy?: string;
  notes?: string;
}

export interface AccidentRecord {
  id: string;
  vehicleId: string;
  date: string;
  location?: string;
  description?: string;
  severity: AccidentSeverity;
  cost?: number | string;
  claimNo?: string;
  status: AccidentStatus;
}

export interface OdometerRecord {
  id: string;
  vehicleId: string;
  date: string;
  reading: number;
  recordedBy?: string;
  notes?: string;
}

export interface FleetData {
  vehicles: Vehicle[];
  maintenance: MaintenanceRecord[];
  releases: ReleaseRecord[];
  returns: ReturnRecord[];
  accidents: AccidentRecord[];
  odometer: OdometerRecord[];
  users?: UserAccount[];
}

export type ViewTab = 'overview' | 'vehicles' | 'maintenance' | 'releases' | 'returns' | 'accidents' | 'odometer' | 'users';

export interface AlertItem {
  id: string;
  danger: boolean;
  tag: string;
  msg: string;
  type: 'maintenance' | 'release' | 'accident';
  vehicleLabel: string;
}
