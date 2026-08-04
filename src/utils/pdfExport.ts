import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FleetData, Company, COMPANIES, ViewTab } from '../types';

function dateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

function niceDate(): string {
  return new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

function fmtDate(d?: string): string {
  if (!d) return '—';
  try {
    const dt = new Date(d + 'T00:00:00');
    return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return d;
  }
}

function vehicleLabel(data: FleetData, id: string): string {
  const v = data.vehicles.find(item => item.id === id);
  return v ? `${v.plate} · ${[v.make, v.model].filter(Boolean).join(' ')}`.trim() : '—';
}

function addReportHeader(doc: jsPDF, title: string, subtitle?: string): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Dark header bar
  doc.setFillColor(13, 17, 23);
  doc.rect(0, 0, pageWidth, 26, 'F');
  
  // Brand title
  doc.setTextColor(232, 163, 61); // Amber accent
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('Fleet Logbook', 12, 12);
  
  // Report title
  doc.setTextColor(230, 237, 243);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(title, 12, 20);
  
  // Metadata right-aligned
  doc.setTextColor(139, 150, 165);
  doc.setFontSize(8.5);
  doc.text(`Generated ${niceDate()}${subtitle ? '  ·  ' + subtitle : ''}`, pageWidth - 12, 12, { align: 'right' });
  
  return 34;
}

export function tableConfigFor(data: FleetData, entityKey: ViewTab, companyFilter: string) {
  let vehicles = [...data.vehicles];
  let maintenance = [...data.maintenance];
  let releases = [...data.releases];
  let accidents = [...data.accidents];
  let odometer = [...data.odometer];

  if (companyFilter !== 'All') {
    vehicles = vehicles.filter(v => v.company === companyFilter);
    maintenance = maintenance.filter(m => {
      const v = data.vehicles.find(item => item.id === m.vehicleId);
      return v && v.company === companyFilter;
    });
    releases = releases.filter(r => {
      const v = data.vehicles.find(item => item.id === r.vehicleId);
      return v && v.company === companyFilter;
    });
    accidents = accidents.filter(a => {
      const v = data.vehicles.find(item => item.id === a.vehicleId);
      return v && v.company === companyFilter;
    });
    odometer = odometer.filter(o => {
      const v = data.vehicles.find(item => item.id === o.vehicleId);
      return v && v.company === companyFilter;
    });
  }

  if (entityKey === 'vehicles') {
    return {
      head: [['Plate', 'Provider', 'Employee', 'Project', 'Make', 'Model', 'Year', 'Mobile No.', 'Date Received', 'Status', 'Remarks']],
      body: vehicles.map(v => [
        v.plate || '—',
        v.company || '—',
        v.employeeName || '—',
        v.projectName || '—',
        v.make || '—',
        v.model || '—',
        String(v.year || '—'),
        v.mobileNo || '—',
        fmtDate(v.releasedDate),
        v.status || '—',
        v.notes || '—'
      ])
    };
  }

  if (entityKey === 'maintenance') {
    return {
      head: [['Vehicle', 'Provider', 'Date', 'Type', 'Description', 'Cost (SAR)', 'Next Due', 'Status']],
      body: maintenance.map(m => {
        const v = data.vehicles.find(item => item.id === m.vehicleId);
        return [
          vehicleLabel(data, m.vehicleId),
          v ? v.company : '—',
          fmtDate(m.date),
          m.type || '—',
          m.description || '—',
          m.cost ? Number(m.cost).toLocaleString() : '—',
          fmtDate(m.nextDue),
          m.status || '—'
        ];
      })
    };
  }

  if (entityKey === 'releases') {
    return {
      head: [['Vehicle', 'Provider', 'Released To', 'Department', 'Purpose', 'Released', 'Expected Return', 'Actual Return', 'Status']],
      body: releases.map(r => {
        const v = data.vehicles.find(item => item.id === r.vehicleId);
        return [
          vehicleLabel(data, r.vehicleId),
          v ? v.company : '—',
          r.releasedTo || '—',
          r.department || '—',
          r.purpose || '—',
          fmtDate(r.releaseDate),
          fmtDate(r.expectedReturn),
          fmtDate(r.actualReturn),
          r.status || '—'
        ];
      })
    };
  }

  if (entityKey === 'returns') {
    const returnsList = data.returns || [];
    let filteredReturns = [...returnsList];
    if (companyFilter !== 'All') {
      filteredReturns = filteredReturns.filter(r => {
        const v = data.vehicles.find(item => item.id === r.vehicleId);
        return v && v.company === companyFilter;
      });
    }
    return {
      head: [['Vehicle', 'Provider', 'Returned By', 'Department', 'Return Date', 'Odometer (km)', 'Fuel Level', 'Condition', 'Received By', 'Notes']],
      body: filteredReturns.map(r => {
        const v = data.vehicles.find(item => item.id === r.vehicleId);
        return [
          vehicleLabel(data, r.vehicleId),
          v ? v.company : '—',
          r.returnedBy || '—',
          r.department || '—',
          fmtDate(r.returnDate),
          r.odometerReading ? Number(r.odometerReading).toLocaleString() + ' km' : '—',
          r.fuelLevel || '—',
          r.condition || '—',
          r.receivedBy || '—',
          r.notes || '—'
        ];
      })
    };
  }

  if (entityKey === 'accidents') {
    return {
      head: [['Vehicle', 'Provider', 'Date', 'Location', 'Description', 'Severity', 'Est. Cost (SAR)', 'Claim #', 'Status']],
      body: accidents.map(a => {
        const v = data.vehicles.find(item => item.id === a.vehicleId);
        return [
          vehicleLabel(data, a.vehicleId),
          v ? v.company : '—',
          fmtDate(a.date),
          a.location || '—',
          a.description || '—',
          a.severity || '—',
          a.cost ? Number(a.cost).toLocaleString() : '—',
          a.claimNo || '—',
          a.status || '—'
        ];
      })
    };
  }

  if (entityKey === 'odometer') {
    const sorted = [...odometer].sort((a, b) =>
      a.vehicleId === b.vehicleId ? new Date(a.date).getTime() - new Date(b.date).getTime() : 0
    );
    const lastByVehicle: Record<string, number> = {};
    const deltaMap: Record<string, number | null> = {};

    sorted.forEach(o => {
      const prev = lastByVehicle[o.vehicleId];
      deltaMap[o.id] = prev !== undefined ? o.reading - prev : null;
      lastByVehicle[o.vehicleId] = o.reading;
    });

    const displayRows = [...odometer].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return {
      head: [['Vehicle', 'Provider', 'Date', 'Reading (km)', 'Change Since Last', 'Recorded By', 'Notes']],
      body: displayRows.map(o => {
        const v = data.vehicles.find(item => item.id === o.vehicleId);
        const d = deltaMap[o.id];
        return [
          vehicleLabel(data, o.vehicleId),
          v ? v.company : '—',
          fmtDate(o.date),
          Number(o.reading).toLocaleString(),
          d !== null && d !== undefined ? (d >= 0 ? '+' : '') + d.toLocaleString() + ' km' : '—',
          o.recordedBy || '—',
          o.notes || '—'
        ];
      })
    };
  }

  if (entityKey === 'users') {
    const usersList = data.users || [];
    return {
      head: [['Full Name', 'Email Address', 'Role', 'Department / Entity', 'Access Code', 'Registered Date', 'Registered By']],
      body: usersList.map(u => [
        u.name,
        u.email,
        u.role === 'admin' ? 'Admin' : u.role === 'headoffice' ? 'Head Office' : 'Fleet Manager',
        u.department,
        u.accessCode || '—',
        fmtDate(u.createdAt),
        u.registeredBy || 'Admin'
      ])
    };
  }

  return { head: [[]], body: [] };
}

export function exportEntityPDF(data: FleetData, entityKey: ViewTab, companyFilter: string = 'All') {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const titles: Record<string, string> = {
    vehicles: 'Vehicles Master List',
    maintenance: 'Vehicle Maintenance Monitoring',
    releases: 'Vehicle Release Tracking',
    returns: 'Returned Vehicles Inspection Log',
    accidents: 'Car Accident Log',
    odometer: 'Odometer Monitoring',
    users: 'Registered Users & Head Office Registry'
  };

  const title = titles[entityKey] || entityKey;
  const subtitle = companyFilter !== 'All' ? `Provider: ${companyFilter}` : 'All Providers';
  const startY = addReportHeader(doc, title, subtitle);

  const cfg = tableConfigFor(data, entityKey, companyFilter);

  autoTable(doc, {
    head: cfg.head,
    body: cfg.body.length ? cfg.body : [['No records logged yet.', ...Array(Math.max(cfg.head[0].length - 1, 0)).fill('')]],
    startY,
    styles: { fontSize: 8, cellPadding: 3, textColor: [30, 35, 42], lineColor: [220, 224, 229], lineWidth: 0.1 },
    headStyles: { fillColor: [27, 35, 48], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [246, 247, 249] },
    margin: { left: 12, right: 12 }
  });

  doc.save(`fleet-${entityKey}-${companyFilter.toLowerCase().replace(/\s+/g, '_')}-${dateStamp()}.pdf`);
}

export function exportFullReportPDF(data: FleetData) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  let y = addReportHeader(doc, 'Full Fleet Operations Report', 'All Providers');

  // Summary stats
  const totalVehicles = data.vehicles.length;
  const released = data.releases.filter(r => r.status === 'Out').length;
  const openMaint = data.maintenance.filter(m => m.status !== 'Completed').length;
  const openAcc = data.accidents.filter(a => a.status !== 'Closed').length;

  autoTable(doc, {
    head: [['Total Vehicles', 'Currently Released', 'Open Maintenance Cases', 'Open Accident Cases']],
    body: [[totalVehicles, released, openMaint, openAcc]],
    startY: y,
    styles: { fontSize: 9, halign: 'center', cellPadding: 5, textColor: [30, 35, 42] },
    headStyles: { fillColor: [232, 163, 61], textColor: [26, 18, 0], fontStyle: 'bold' },
    margin: { left: 12, right: 12 }
  });

  y = (doc as any).lastAutoTable.finalY + 6;

  // Breakdown by Provider
  autoTable(doc, {
    head: [['Provider', 'Vehicles', 'Released Now', 'Open Maintenance', 'Open Accidents']],
    body: COMPANIES.map(co => {
      const vCount = data.vehicles.filter(v => v.company === co).length;
      const relCount = data.releases.filter(r => {
        const v = data.vehicles.find(item => item.id === r.vehicleId);
        return v && v.company === co && r.status === 'Out';
      }).length;
      const maintCount = data.maintenance.filter(m => {
        const v = data.vehicles.find(item => item.id === m.vehicleId);
        return v && v.company === co && m.status !== 'Completed';
      }).length;
      const accCount = data.accidents.filter(a => {
        const v = data.vehicles.find(item => item.id === a.vehicleId);
        return v && v.company === co && a.status !== 'Closed';
      }).length;
      return [co, vCount, relCount, maintCount, accCount];
    }),
    startY: y,
    styles: { fontSize: 9, cellPadding: 4, textColor: [30, 35, 42] },
    headStyles: { fillColor: [27, 35, 48], textColor: 255, fontStyle: 'bold' },
    margin: { left: 12, right: 12 }
  });

  const sections: [ViewTab, string][] = [
    ['vehicles', 'Vehicles Master List'],
    ['maintenance', 'Vehicle Maintenance Monitoring'],
    ['releases', 'Vehicle Release Tracking'],
    ['returns', 'Returned Vehicles Inspection Log'],
    ['accidents', 'Car Accident Log'],
    ['odometer', 'Odometer Monitoring']
  ];

  sections.forEach(([key, title]) => {
    doc.addPage();
    const startY2 = addReportHeader(doc, title, 'All Providers');
    const cfg = tableConfigFor(data, key, 'All');

    autoTable(doc, {
      head: cfg.head,
      body: cfg.body.length ? cfg.body : [['No records logged yet.', ...Array(Math.max(cfg.head[0].length - 1, 0)).fill('')]],
      startY: startY2,
      styles: { fontSize: 8, cellPadding: 3, textColor: [30, 35, 42], lineColor: [220, 224, 229], lineWidth: 0.1 },
      headStyles: { fillColor: [27, 35, 48], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [246, 247, 249] },
      margin: { left: 12, right: 12 }
    });
  });

  doc.save(`fleet-logbook-full-report-${dateStamp()}.pdf`);
}
