import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';
import {
  FleetData,
  Vehicle,
  MaintenanceRecord,
  ReleaseRecord,
  ReturnRecord,
  AccidentRecord,
  OdometerRecord,
  UserAccount,
  Company,
  MaintenanceType
} from '../types';
import { generateUid } from './storage';

// Set up worker for pdfjs-dist if in browser environment
if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '3.11.174'}/pdf.worker.min.js`;
}

export interface ParsedImportResult {
  fileType: 'excel' | 'csv' | 'pdf' | 'json';
  fileName: string;
  targetCategory: 'auto' | 'vehicles' | 'maintenance' | 'releases' | 'returns' | 'accidents' | 'odometer' | 'users';
  vehicles: Vehicle[];
  maintenance: MaintenanceRecord[];
  releases: ReleaseRecord[];
  returns: ReturnRecord[];
  accidents: AccidentRecord[];
  odometer: OdometerRecord[];
  users: UserAccount[];
  rawRowsCount: number;
  warnings: string[];
}

/**
 * Normalizes header string for fuzzy matching
 */
function normHeader(str: any): string {
  if (!str) return '';
  return String(str).toLowerCase().trim().replace(/[^a-z0-9]/g, '');
}

/**
 * Parses raw Excel / CSV file using SheetJS
 */
export async function parseExcelOrCsvFile(
  file: File,
  targetCategory: ParsedImportResult['targetCategory'] = 'auto'
): Promise<ParsedImportResult> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array' });

  const result: ParsedImportResult = {
    fileType: file.name.endsWith('.csv') ? 'csv' : 'excel',
    fileName: file.name,
    targetCategory,
    vehicles: [],
    maintenance: [],
    releases: [],
    returns: [],
    accidents: [],
    odometer: [],
    users: [],
    rawRowsCount: 0,
    warnings: [],
  };

  // Process all sheets in the workbook
  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    const rawRows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
    if (!rawRows || rawRows.length === 0) continue;

    result.rawRowsCount += rawRows.length;

    // Detect sheet purpose or category from sheet name or row headers
    const normSheetName = sheetName.toLowerCase();
    let cat = targetCategory;

    if (cat === 'auto') {
      if (normSheetName.includes('vehic') || normSheetName.includes('car') || normSheetName.includes('سيار')) {
        cat = 'vehicles';
      } else if (normSheetName.includes('maint') || normSheetName.includes('serv') || normSheetName.includes('صيان')) {
        cat = 'maintenance';
      } else if (normSheetName.includes('relea') || normSheetName.includes('out') || normSheetName.includes('تسليم')) {
        cat = 'releases';
      } else if (normSheetName.includes('retur') || normSheetName.includes('in') || normSheetName.includes('إرجاع')) {
        cat = 'returns';
      } else if (normSheetName.includes('acci') || normSheetName.includes('crash') || normSheetName.includes('حوادث')) {
        cat = 'accidents';
      } else if (normSheetName.includes('odo') || normSheetName.includes('mile') || normSheetName.includes('عداد')) {
        cat = 'odometer';
      } else if (normSheetName.includes('user') || normSheetName.includes('مستخدم')) {
        cat = 'users';
      } else {
        // Inspect headers of first row
        const headers = Object.keys(rawRows[0]).map(normHeader);
        if (headers.some(h => h.includes('plate') || h.includes('vin') || h.includes('make'))) {
          cat = 'vehicles';
        } else if (headers.some(h => h.includes('maint') || h.includes('serv') || h.includes('provider'))) {
          cat = 'maintenance';
        } else if (headers.some(h => h.includes('releasedto') || h.includes('purpose') || h.includes('expectedreturn'))) {
          cat = 'releases';
        } else if (headers.some(h => h.includes('severity') || h.includes('incident') || h.includes('accident'))) {
          cat = 'accidents';
        } else if (headers.some(h => h.includes('reading') || h.includes('km') || h.includes('mileage'))) {
          cat = 'odometer';
        } else if (headers.some(h => h.includes('email') || h.includes('accesscode') || h.includes('role'))) {
          cat = 'users';
        } else {
          cat = 'vehicles'; // Default fallback
        }
      }
    }

    // Map raw rows into domain models
    rawRows.forEach((row, idx) => {
      // Find values by fuzzy header key
      const getVal = (...keys: string[]): string => {
        for (const k of Object.keys(row)) {
          const nk = normHeader(k);
          if (keys.some(key => nk.includes(normHeader(key)))) {
            return String(row[k]).trim();
          }
        }
        return '';
      };

      if (cat === 'vehicles') {
        const plate = getVal('plate', 'plate number', 'لوحة', 'رقم اللوحة') || `EXT-${1000 + idx}`;
        const make = getVal('make', 'brand', 'ماركة', 'الماركة') || 'Toyota';
        const model = getVal('model', 'موديل', 'الموديل') || 'Camry';
        const yearVal = parseInt(getVal('year', 'سنة', 'سنة الصنع')) || new Date().getFullYear();
        const companyRaw = getVal('company', 'provider', 'شركة', 'الشركة');
        let company: Company = 'Al Jomaih';
        if (companyRaw.toLowerCase().includes('jabr') || companyRaw.includes('جبر')) company = 'Al Jabr';
        if (companyRaw.toLowerCase().includes('lumi') || companyRaw.includes('لومي')) company = 'Lumi';

        const statusRaw = getVal('status', 'حالة', 'الحالة');
        let status: Vehicle['status'] = 'Active';
        if (statusRaw.toLowerCase().includes('release') || statusRaw.includes('مستلم')) status = 'Released';
        if (statusRaw.toLowerCase().includes('maint') || statusRaw.includes('صيانة')) status = 'In Maintenance';
        if (statusRaw.toLowerCase().includes('retir') || statusRaw.includes('متقاعد')) status = 'Retired';

        result.vehicles.push({
          id: `v-imp-${generateUid()}-${idx}`,
          plate,
          make,
          model,
          year: yearVal,
          company,
          status,
          employeeName: getVal('employee', 'driver', 'assignedto', 'سائق', 'المستخدم') || undefined,
          notes: getVal('notes', 'ملاحظات') || undefined,
        });
      } else if (cat === 'maintenance') {
        let maintType: MaintenanceType = 'Oil change';
        const rawType = getVal('type', 'نوع الصيانة').toLowerCase();
        if (rawType.includes('tire') || rawType.includes('إطار')) maintType = 'Tire service';
        if (rawType.includes('brake') || rawType.includes('فرامل')) maintType = 'Brake service';
        if (rawType.includes('inspect') || rawType.includes('فحص')) maintType = 'Inspection';
        if (rawType.includes('body') || rawType.includes('paint') || rawType.includes('سمكرة')) maintType = 'Body/paint';
        if (rawType.includes('general') || rawType.includes('عامة')) maintType = 'General service';

        result.maintenance.push({
          id: `m-imp-${generateUid()}-${idx}`,
          vehicleId: getVal('vehicleid', 'vehicle', 'plate', 'المركبة') || 'v-01',
          type: maintType,
          date: getVal('date', 'تاريخ') || new Date().toISOString().split('T')[0],
          cost: parseFloat(getVal('cost', 'تكلفة', 'المبلغ')) || 350,
          status: (getVal('status', 'الحالة') || 'In Progress') as any,
          provider: getVal('provider', 'vendor', 'ورشة', 'المركز') || 'Official Service Center',
          nextDue: getVal('nextdue', 'الصيانة القادمة') || undefined,
          description: getVal('notes', 'description', 'ملاحظات', 'الوصف') || undefined,
        });
      } else if (cat === 'releases') {
        result.releases.push({
          id: `r-imp-${generateUid()}-${idx}`,
          vehicleId: getVal('vehicleid', 'vehicle', 'plate', 'المركبة') || 'v-01',
          releasedTo: getVal('releasedto', 'driver', 'اسم المستلم') || 'Fleet Driver',
          releaseDate: getVal('releasedate', 'date', 'تاريخ الاستلام') || new Date().toISOString().split('T')[0],
          expectedReturn: getVal('expectedreturn', 'تاريخ الإرجاع المتوقع') || new Date().toISOString().split('T')[0],
          purpose: getVal('purpose', 'الغرض') || 'Official Transport',
          status: (getVal('status', 'الحالة') || 'Out') as any,
        });
      } else if (cat === 'returns') {
        result.returns.push({
          id: `ret-imp-${generateUid()}-${idx}`,
          vehicleId: getVal('vehicleid', 'vehicle', 'plate', 'المركبة') || 'v-01',
          returnDate: getVal('returndate', 'date', 'تاريخ الإرجاع') || new Date().toISOString().split('T')[0],
          returnedBy: getVal('returnedby', 'driver', 'اسم المرجِع') || 'Fleet Driver',
          condition: (getVal('condition', 'حالة المركبة') || 'Good') as any,
          fuelLevel: (getVal('fuellevel', 'مستوى الوقود') || 'Full') as any,
          odometerReading: parseInt(getVal('odometer', 'km', 'العداد')) || 45000,
          receivedBy: getVal('receivedby', 'inspectedby', 'المستلم') || 'Head Office Inspector',
          notes: getVal('notes', 'ملاحظات') || undefined,
        });
      } else if (cat === 'accidents') {
        result.accidents.push({
          id: `a-imp-${generateUid()}-${idx}`,
          vehicleId: getVal('vehicleid', 'vehicle', 'plate', 'المركبة') || 'v-01',
          date: getVal('date', 'تاريخ الحادث') || new Date().toISOString().split('T')[0],
          severity: (getVal('severity', 'خطورة الحادث') || 'Minor') as any,
          description: getVal('description', 'driver', 'الوصف', 'اسم السائق') || 'Imported accident record',
          cost: parseFloat(getVal('cost', 'تكلفة التقدير')) || 1200,
          status: (getVal('status', 'الحالة') || 'Reported') as any,
        });
      } else if (cat === 'odometer') {
        result.odometer.push({
          id: `o-imp-${generateUid()}-${idx}`,
          vehicleId: getVal('vehicleid', 'vehicle', 'plate', 'المركبة') || 'v-01',
          date: getVal('date', 'تاريخ القراءة') || new Date().toISOString().split('T')[0],
          reading: parseInt(getVal('reading', 'km', 'قراءة العداد')) || 50000,
          recordedBy: getVal('recordedby', 'سُجل بواسطة') || 'Inspector',
          notes: getVal('notes', 'ملاحظات') || undefined,
        });
      } else if (cat === 'users') {
        result.users.push({
          id: `usr-imp-${generateUid()}-${idx}`,
          name: getVal('name', 'الاسم') || 'Fleet Staff',
          email: getVal('email', 'البريد') || `user${idx}@fleet.sa`,
          role: (getVal('role', 'الدور') || 'manager') as any,
          department: getVal('department', 'القسم') || 'Operations',
          accessCode: getVal('accesscode', 'رمز الوصول') || `HO-${1000 + idx}`,
          createdAt: new Date().toISOString().split('T')[0],
          registeredBy: 'Imported'
        });
      }
    });
  }

  return result;
}

/**
 * Parses raw text extracted from PDF file using pdfjs-dist
 */
export async function parsePdfFile(
  file: File,
  targetCategory: ParsedImportResult['targetCategory'] = 'auto'
): Promise<ParsedImportResult> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item: any) => item.str).join(' ');
    fullText += pageText + '\n';
  }

  const result: ParsedImportResult = {
    fileType: 'pdf',
    fileName: file.name,
    targetCategory,
    vehicles: [],
    maintenance: [],
    releases: [],
    returns: [],
    accidents: [],
    odometer: [],
    users: [],
    rawRowsCount: 0,
    warnings: [],
  };

  // Extract lines and look for plate patterns (e.g. ABC 1234 or KSA-9988 or 1234 ABC)
  const lines = fullText.split('\n').map(l => l.trim()).filter(Boolean);
  result.rawRowsCount = lines.length;

  lines.forEach((line, idx) => {
    // If line looks like a vehicle entry
    if (line.toLowerCase().includes('plate') || line.toLowerCase().includes('camry') || line.toLowerCase().includes('toyota') || line.toLowerCase().includes('اللوحة') || /\d{3,4}\s?[A-Za-z]{2,3}/.test(line)) {
      const parts = line.split(/\s+/);
      const plateMatch = line.match(/\d{3,4}[\s\-][A-Za-z]{2,3}/) || line.match(/[A-Z]{2,3}[\s\-]\d{3,4}/);
      const plate = plateMatch ? plateMatch[0] : parts[0] || `PDF-${100 + idx}`;

      result.vehicles.push({
        id: `v-pdf-${generateUid()}-${idx}`,
        plate,
        make: parts.find(p => ['Toyota', 'Hyundai', 'Nissan', 'Ford', 'GMC', 'Kia'].includes(p)) || 'Toyota',
        model: parts.find(p => ['Camry', 'Elantra', 'Altima', 'Tahoe', 'Yukon', 'Sonata', 'Accent'].includes(p)) || 'Fleet Vehicle',
        year: 2024,
        company: 'Al Jomaih',
        status: 'Active',
        notes: `Imported from PDF (${file.name})`,
      });
    }
  });

  if (result.vehicles.length === 0) {
    result.warnings.push('Could not automatically identify structured vehicle tables in PDF. A generic vehicle record was extracted.');
    result.vehicles.push({
      id: `v-pdf-gen-${generateUid()}`,
      plate: 'KSA-9999',
      make: 'Fleet',
      model: 'PDF Log Import',
      year: new Date().getFullYear(),
      company: 'Al Jomaih',
      status: 'Active',
      notes: `Extracted text from PDF "${file.name}" (${lines.length} lines parsed)`,
    });
  }

  return result;
}

/**
 * Downloads a sample Excel (.xlsx) template for fleet import
 */
export function downloadSampleExcelTemplate(): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Vehicles
  const vehiclesData = [
    { 'Plate Number': 'KSA-1020', 'Make / Brand': 'Toyota', 'Model': 'Camry', 'Year': 2024, 'Company Provider': 'Al Jomaih', 'Status': 'Active', 'Assigned Employee': 'Mohammed Ali', 'Notes': 'Executive fleet' },
    { 'Plate Number': 'KSA-3040', 'Make / Brand': 'Hyundai', 'Model': 'Elantra', 'Year': 2023, 'Company Provider': 'Al Jabr', 'Status': 'Released', 'Assigned Employee': 'Ahmad Salem', 'Notes': 'On assignment' },
    { 'Plate Number': 'KSA-5060', 'Make / Brand': 'Nissan', 'Model': 'Altima', 'Year': 2024, 'Company Provider': 'Lumi', 'Status': 'In Maintenance', 'Assigned Employee': 'Khaled Omar', 'Notes': 'Oil service' },
  ];
  const wsVehicles = XLSX.utils.json_to_sheet(vehiclesData);
  XLSX.utils.book_append_sheet(wb, wsVehicles, 'Vehicles');

  // Sheet 2: Maintenance
  const maintenanceData = [
    { 'Vehicle Plate': 'KSA-1020', 'Service Type': 'Oil change', 'Date': '2026-08-01', 'Cost (SAR)': 350, 'Status': 'Completed', 'Service Center Provider': 'Official Toyota Center', 'Next Due Date': '2026-11-01', 'Description': 'Full synthetic oil filter change' }
  ];
  const wsMaint = XLSX.utils.json_to_sheet(maintenanceData);
  XLSX.utils.book_append_sheet(wb, wsMaint, 'Maintenance');

  // Sheet 3: Releases
  const releaseData = [
    { 'Vehicle Plate': 'KSA-3040', 'Released To Driver': 'Ahmad Salem', 'Release Date': '2026-08-02', 'Expected Return Date': '2026-08-10', 'Purpose': 'Client Site Visit', 'Status': 'Out' }
  ];
  const wsReleases = XLSX.utils.json_to_sheet(releaseData);
  XLSX.utils.book_append_sheet(wb, wsReleases, 'Releases');

  // Download
  XLSX.writeFile(wb, 'Fleet_Logbook_Import_Template.xlsx');
}

/**
 * Exports current full fleet data into Excel workbook (.xlsx)
 */
export function exportFleetToExcel(data: FleetData): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Vehicles
  const ws1 = XLSX.utils.json_to_sheet(data.vehicles);
  XLSX.utils.book_append_sheet(wb, ws1, 'Vehicles');

  // Sheet 2: Maintenance
  const ws2 = XLSX.utils.json_to_sheet(data.maintenance);
  XLSX.utils.book_append_sheet(wb, ws2, 'Maintenance');

  // Sheet 3: Releases
  const ws3 = XLSX.utils.json_to_sheet(data.releases);
  XLSX.utils.book_append_sheet(wb, ws3, 'Releases');

  // Sheet 4: Returns
  const ws4 = XLSX.utils.json_to_sheet(data.returns || []);
  XLSX.utils.book_append_sheet(wb, ws4, 'Returns');

  // Sheet 5: Accidents
  const ws5 = XLSX.utils.json_to_sheet(data.accidents);
  XLSX.utils.book_append_sheet(wb, ws5, 'Accidents');

  // Sheet 6: Odometer
  const ws6 = XLSX.utils.json_to_sheet(data.odometer);
  XLSX.utils.book_append_sheet(wb, ws6, 'Odometer');

  // Sheet 7: Users
  const ws7 = XLSX.utils.json_to_sheet(data.users || []);
  XLSX.utils.book_append_sheet(wb, ws7, 'Registered Users');

  XLSX.writeFile(wb, `Fleet_Logbook_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
}
