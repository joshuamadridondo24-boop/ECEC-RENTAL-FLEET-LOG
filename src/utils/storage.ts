import { FleetData, Vehicle, MaintenanceRecord, ReleaseRecord, ReturnRecord, AccidentRecord, OdometerRecord } from '../types';

const STORAGE_KEY = 'fleet_logbook_data_v2';

export const INITIAL_DATA: FleetData = {
  vehicles: [
    {
      id: 'v-camry-01',
      plate: 'RUH 4821',
      company: 'Al Jomaih',
      employeeName: 'Ahmed Al-Harbi',
      projectName: 'Operations Dept',
      make: 'Toyota',
      model: 'Camry',
      year: 2023,
      mobileNo: '0501234567',
      releasedDate: '2026-01-15',
      status: 'Released',
      notes: 'Standard sedan for operational staff',
    },
    {
      id: 'v-elantra-02',
      plate: 'JED 9102',
      company: 'Al Jabr',
      employeeName: 'Khalid Mansour',
      projectName: 'Sales & Marketing',
      make: 'Hyundai',
      model: 'Elantra',
      year: 2024,
      mobileNo: '0559876543',
      releasedDate: '2026-02-01',
      status: 'Active',
      notes: 'Compact vehicle assigned to sales team',
    },
    {
      id: 'v-sunny-03',
      plate: 'DMM 3389',
      company: 'Lumi',
      employeeName: 'Tariq Aziz',
      projectName: 'Logistics Division',
      make: 'Nissan',
      model: 'Sunny',
      year: 2022,
      mobileNo: '0541122334',
      releasedDate: '2026-01-10',
      status: 'In Maintenance',
      notes: 'Returned from field deployment, scheduled for oil change',
    },
    {
      id: 'v-taurus-04',
      plate: 'RUH 1055',
      company: 'Al Jomaih',
      employeeName: 'Mohammed Saad',
      projectName: 'Executive Fleet',
      make: 'Ford',
      model: 'Taurus',
      year: 2024,
      mobileNo: '0567788990',
      releasedDate: '2026-03-12',
      status: 'Released',
      notes: 'Executive sedan',
    },
  ],
  maintenance: [
    {
      id: 'm-01',
      vehicleId: 'v-sunny-03',
      date: '2026-08-02',
      type: 'Oil change',
      description: 'Engine oil and air filter replacement following vehicle return',
      cost: 350,
      provider: 'Petromin Express',
      nextDue: '2026-08-10',
      status: 'In Progress',
    },
  ],
  releases: [
    {
      id: 'r-01',
      vehicleId: 'v-camry-01',
      releasedTo: 'Ahmed Al-Harbi',
      department: 'Operations Dept',
      purpose: 'Field Inspection',
      releaseDate: '2026-01-15',
      expectedReturn: '2026-08-15',
      status: 'Out',
    },
    {
      id: 'r-02',
      vehicleId: 'v-taurus-04',
      releasedTo: 'Mohammed Saad',
      department: 'Executive Fleet',
      purpose: 'Management Travel',
      releaseDate: '2026-03-12',
      expectedReturn: '2026-08-10',
      status: 'Out',
    },
    {
      id: 'r-03',
      vehicleId: 'v-elantra-02',
      releasedTo: 'Sami Al-Otaibi',
      department: 'IT Field Support',
      purpose: 'Site Deployment',
      releaseDate: '2026-01-05',
      expectedReturn: '2026-07-25',
      actualReturn: '2026-07-24',
      status: 'Returned',
    },
  ],
  returns: [
    {
      id: 'ret-01',
      releaseId: 'r-03',
      vehicleId: 'v-elantra-02',
      returnedBy: 'Sami Al-Otaibi',
      department: 'IT Field Support',
      returnDate: '2026-07-24',
      odometerReading: 24850,
      fuelLevel: 'Full',
      condition: 'Excellent',
      receivedBy: 'Fahad Al-Ghamdi (Inspector)',
      notes: 'Vehicle returned in clean condition. All tools and spare tire present.',
    },
    {
      id: 'ret-02',
      vehicleId: 'v-sunny-03',
      returnedBy: 'Tariq Aziz',
      department: 'Logistics Division',
      returnDate: '2026-08-01',
      odometerReading: 41200,
      fuelLevel: '3/4',
      condition: 'Needs Service',
      receivedBy: 'Fahad Al-Ghamdi (Inspector)',
      notes: 'Returned with oil service alert. Sent to Petromin Express.',
    },
  ],
  accidents: [
    {
      id: 'a-01',
      vehicleId: 'v-elantra-02',
      date: '2026-06-15',
      location: 'Riyadh - King Fahd Rd',
      description: 'Minor bumper scuff during reverse parking',
      severity: 'Minor',
      cost: 850,
      claimNo: 'CLM-2026-8812',
      status: 'Closed',
    },
  ],
  odometer: [
    {
      id: 'o-01',
      vehicleId: 'v-camry-01',
      date: '2026-08-01',
      reading: 18500,
      recordedBy: 'Ahmed Al-Harbi',
      notes: 'Monthly fleet check',
    },
    {
      id: 'o-02',
      vehicleId: 'v-elantra-02',
      date: '2026-07-24',
      reading: 24850,
      recordedBy: 'Fahad Al-Ghamdi',
      notes: 'Return inspection odometer log',
    },
    {
      id: 'o-03',
      vehicleId: 'v-sunny-03',
      date: '2026-08-01',
      reading: 41200,
      recordedBy: 'Fahad Al-Ghamdi',
      notes: 'Return check reading',
    },
  ],
  users: [
    {
      id: 'usr-admin-01',
      name: 'System Admin',
      email: 'admin@fleetlogbook.com',
      role: 'admin',
      department: 'Fleet Operations HQ',
      accessCode: 'ADM-9021',
      createdAt: '2026-08-01',
      registeredBy: 'System Superadmin',
    },
    {
      id: 'usr-ho-02',
      name: 'Head Office Executive',
      email: 'headoffice@fleetlogbook.com',
      role: 'headoffice',
      department: 'Executive Management',
      accessCode: 'HO-5820',
      createdAt: '2026-08-02',
      registeredBy: 'System Admin',
    },
  ],
};

export function loadFleetData(): FleetData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveFleetData(INITIAL_DATA);
      return INITIAL_DATA;
    }
    const parsed = JSON.parse(raw);
    return {
      vehicles: parsed.vehicles || [],
      maintenance: parsed.maintenance || [],
      releases: parsed.releases || [],
      returns: parsed.returns || [],
      accidents: parsed.accidents || [],
      odometer: parsed.odometer || [],
      users: parsed.users || INITIAL_DATA.users,
    };
  } catch (err) {
    console.error('Failed to load fleet data from localStorage:', err);
    return INITIAL_DATA;
  }
}

export function saveFleetData(data: FleetData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error('Failed to save fleet data to localStorage:', err);
    return false;
  }
}

export function generateUid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
