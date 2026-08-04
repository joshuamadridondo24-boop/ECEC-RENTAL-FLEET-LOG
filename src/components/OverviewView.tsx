import React, { useState } from 'react';
import { FleetData, COMPANIES, AlertItem, Vehicle, Company } from '../types';
import { CompanyBadge } from './CompanyBadge';
import {
  Download,
  ShieldAlert,
  Clock,
  CheckCircle2,
  TrendingUp,
  Activity,
  Gauge,
  AlertTriangle,
  Wrench,
  Car,
  Award,
  Sparkles,
  PieChart as PieIcon,
  BarChart3,
  Filter,
  DollarSign,
  ArrowUpRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

interface OverviewViewProps {
  data: FleetData;
  onExportPdf: () => void;
}

function daysUntil(d?: string): number | null {
  if (!d) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(d + 'T00:00:00');
  return Math.round((target.getTime() - now.getTime()) / 86400000);
}

function fmtDate(d?: string, lang: 'en' | 'ar' = 'en'): string {
  if (!d) return '—';
  try {
    const dt = new Date(d + 'T00:00:00');
    return dt.toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return d;
  }
}

export const OverviewView: React.FC<OverviewViewProps> = ({ data, onExportPdf }) => {
  const { lang, t } = useThemeLanguage();
  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState<string>('all');

  // Filter fleet data if company selected
  const filteredVehicles = selectedCompanyFilter === 'all'
    ? data.vehicles
    : data.vehicles.filter(v => v.company === selectedCompanyFilter);

  const filteredVehicleIds = new Set(filteredVehicles.map(v => v.id));

  const filteredReleases = data.releases.filter(r => filteredVehicleIds.has(r.vehicleId));
  const filteredMaintenance = data.maintenance.filter(m => filteredVehicleIds.has(m.vehicleId));
  const filteredReturns = (data.returns || []).filter(ret => filteredVehicleIds.has(ret.vehicleId));
  const filteredAccidents = data.accidents.filter(a => filteredVehicleIds.has(a.vehicleId));
  const filteredOdometer = data.odometer.filter(o => filteredVehicleIds.has(o.vehicleId));

  // --- KPI CALCULATIONS ---
  const totalVehiclesCount = filteredVehicles.length;
  const activeReleasesCount = filteredReleases.filter(r => r.status === 'Out').length;
  const activeVehiclesCount = filteredVehicles.filter(v => v.status === 'Active' || v.status === 'Released').length;
  const maintenancePendingCount = filteredMaintenance.filter(m => m.status !== 'Completed').length;
  const openAccidentsCount = filteredAccidents.filter(a => a.status !== 'Closed').length;

  // Fleet Utilization Rate
  const utilizationRate = totalVehiclesCount > 0
    ? Math.round((activeReleasesCount / totalVehiclesCount) * 100)
    : 0;

  // Health Score Calculation: starts at 100%, deducts for maintenance & accidents
  let healthDeductions = (maintenancePendingCount * 12) + (openAccidentsCount * 20);
  const healthScore = Math.max(0, Math.min(100, 100 - healthDeductions));

  // Total Odometer Distance
  const totalOdometer = filteredOdometer.reduce((acc, curr) => acc + (curr.reading || 0), 0);
  const avgOdometer = totalVehiclesCount > 0 ? Math.round(totalOdometer / totalVehiclesCount) : 0;

  // Costs
  const totalMaintCost = filteredMaintenance.reduce((acc, curr) => acc + (curr.cost || 0), 0);
  const totalAccidentCost = filteredAccidents.reduce((acc, curr) => acc + (curr.estimatedCost || 0), 0);
  const totalFleetCost = totalMaintCost + totalAccidentCost;

  // --- RECHARTS DATA PREPARATION ---
  // 1. Provider Comparison Bar Chart
  const providerChartData = COMPANIES.map(co => {
    const coVehicles = data.vehicles.filter(v => v.company === co);
    const coReleases = data.releases.filter(r => {
      const v = data.vehicles.find(item => item.id === r.vehicleId);
      return v && v.company === co && r.status === 'Out';
    });
    const coMaint = data.maintenance.filter(m => {
      const v = data.vehicles.find(item => item.id === m.vehicleId);
      return v && v.company === co && m.status !== 'Completed';
    });
    const coAcc = data.accidents.filter(a => {
      const v = data.vehicles.find(item => item.id === a.vehicleId);
      return v && v.company === co && a.status !== 'Closed';
    });

    return {
      name: co,
      Total: coVehicles.length,
      Active: coReleases.length,
      Maintenance: coMaint.length,
      Accidents: coAcc.length,
    };
  });

  // 2. Status Donut Chart Data
  const statusCounts = {
    Active: filteredVehicles.filter(v => v.status === 'Active').length,
    Released: filteredVehicles.filter(v => v.status === 'Released').length,
    InMaintenance: filteredVehicles.filter(v => v.status === 'In Maintenance').length,
    Inactive: filteredVehicles.filter(v => v.status === 'Inactive').length,
  };

  const statusDonutData = [
    { name: lang === 'ar' ? 'متاحة (نشطة)' : 'Active (Available)', value: statusCounts.Active, color: '#10B981' },
    { name: lang === 'ar' ? 'مستلمة (في المهمة)' : 'Released (In Use)', value: statusCounts.Released, color: '#EAB308' },
    { name: lang === 'ar' ? 'في الصيانة' : 'In Maintenance', value: statusCounts.InMaintenance, color: '#3B82F6' },
    { name: lang === 'ar' ? 'غير نشطة / تالفة' : 'Inactive / Damaged', value: statusCounts.Inactive, color: '#EF4444' },
  ].filter(item => item.value > 0);

  // 3. Returned Vehicle Condition Breakdown
  const conditionCounts = {
    Excellent: filteredReturns.filter(r => r.condition === 'Excellent').length,
    Good: filteredReturns.filter(r => r.condition === 'Good').length,
    NeedsService: filteredReturns.filter(r => r.condition === 'Needs Service').length,
    Damaged: filteredReturns.filter(r => r.condition === 'Damaged').length,
  };

  const conditionData = [
    { name: lang === 'ar' ? 'ممتازة' : 'Excellent', count: conditionCounts.Excellent, fill: '#10B981' },
    { name: lang === 'ar' ? 'جيدة' : 'Good', count: conditionCounts.Good, fill: '#3B82F6' },
    { name: lang === 'ar' ? 'تحتاج صيانة' : 'Needs Service', count: conditionCounts.NeedsService, fill: '#F59E0B' },
    { name: lang === 'ar' ? 'متضررة' : 'Damaged', count: conditionCounts.Damaged, fill: '#EF4444' },
  ];

  // 4. Mileage Ranking (Top Vehicles by Odometer)
  const vehicleMileageMap: Record<string, { vehicle: Vehicle; maxReading: number; date: string }> = {};
  filteredOdometer.forEach(log => {
    const v = filteredVehicles.find(item => item.id === log.vehicleId);
    if (v) {
      if (!vehicleMileageMap[v.id] || log.reading > vehicleMileageMap[v.id].maxReading) {
        vehicleMileageMap[v.id] = { vehicle: v, maxReading: log.reading, date: log.date };
      }
    }
  });

  const topMileageVehicles = Object.values(vehicleMileageMap)
    .sort((a, b) => b.maxReading - a.maxReading)
    .slice(0, 5);

  // --- AUTOMATED EXECUTIVE INSIGHTS ---
  const insights: string[] = [];

  if (utilizationRate >= 70) {
    insights.push(
      lang === 'ar'
        ? `معدل استغلال الأسطول مرتفع ومثالي (${utilizationRate}%)، مما يعكس كفاءة تشغيلية ممتازة في توزيع المركبات.`
        : `High operational fleet utilization at ${utilizationRate}%, indicating efficient vehicle allocation.`
    );
  } else {
    insights.push(
      lang === 'ar'
        ? `معدل استغلال الأسطول حالياً عند ${utilizationRate}%. يمكن إعادة توزيع المركبات المتاحة لرفع الإنتاجية.`
        : `Current fleet utilization is at ${utilizationRate}%. Consider reallocating available vehicles.`
    );
  }

  if (maintenancePendingCount > 0) {
    insights.push(
      lang === 'ar'
        ? `توجد ${maintenancePendingCount} طلبات صيانة معلقة تتطلب المتابعة مع الموردين لمنع توقف المركبات.`
        : `${maintenancePendingCount} pending maintenance service work orders require provider follow-up.`
    );
  } else {
    insights.push(
      lang === 'ar'
        ? `جميع أعمال الصيانة مكتملة، والأسطول يعمل بدون أي تأخيرات فنية معلقة.`
        : `Zero pending maintenance items — all vehicles are fully serviced.`
    );
  }

  if (openAccidentsCount > 0) {
    insights.push(
      lang === 'ar'
        ? `هناك ${openAccidentsCount} بلاغات حوادث مفتوحة قيد المتابعة مع شركات التأمين وقسم إدارة المخاطر.`
        : `${openAccidentsCount} active accident incident cases are under insurance review.`
    );
  }

  // --- ALERTS COMPILATION ---
  const alerts: AlertItem[] = [];

  data.maintenance.forEach(m => {
    if (m.status === 'Completed' || !m.nextDue) return;
    const d = daysUntil(m.nextDue);
    const v = data.vehicles.find(item => item.id === m.vehicleId);
    if (!v) return;
    if (selectedCompanyFilter !== 'all' && v.company !== selectedCompanyFilter) return;

    const vLabel = `${v.plate} (${v.make} ${v.model})`;

    if (d !== null && d <= 7) {
      alerts.push({
        id: `m-${m.id}`,
        type: 'maintenance',
        danger: d < 0,
        tag: fmtDate(m.nextDue, lang),
        vehicleLabel: vLabel,
        msg: lang === 'ar'
          ? `${vLabel} — ${d < 0 ? 'الصيانة متأخرة' : `معدل الصيانة خلال ${d} يوم`} (${m.type})`
          : `${vLabel} — ${d < 0 ? 'maintenance overdue' : `maintenance due in ${d} day${d === 1 ? '' : 's'}`} (${m.type})`
      });
    }
  });

  data.releases.forEach(r => {
    if (r.status !== 'Out' || !r.expectedReturn) return;
    const d = daysUntil(r.expectedReturn);
    const v = data.vehicles.find(item => item.id === r.vehicleId);
    if (!v) return;
    if (selectedCompanyFilter !== 'all' && v.company !== selectedCompanyFilter) return;

    const vLabel = `${v.plate} (${v.make} ${v.model})`;

    if (d !== null && d <= 2) {
      alerts.push({
        id: `r-${r.id}`,
        type: 'release',
        danger: d < 0,
        tag: fmtDate(r.expectedReturn, lang),
        vehicleLabel: vLabel,
        msg: lang === 'ar'
          ? `${vLabel} مستلمة بواسطة ${r.releasedTo || 'السائق'} — ${d < 0 ? 'متأخرة عن الإرجاع' : `متوقع إرجاعها خلال ${d} يوم`}`
          : `${vLabel} released to ${r.releasedTo || 'driver'} — ${d < 0 ? 'overdue for return' : `due back in ${d} day${d === 1 ? '' : 's'}`}`
      });
    }
  });

  data.accidents.forEach(a => {
    if (a.status === 'Closed') return;
    const v = data.vehicles.find(item => item.id === a.vehicleId);
    if (!v) return;
    if (selectedCompanyFilter !== 'all' && v.company !== selectedCompanyFilter) return;

    const vLabel = `${v.plate} (${v.make} ${v.model})`;

    alerts.push({
      id: `a-${a.id}`,
      type: 'accident',
      danger: true,
      tag: fmtDate(a.date, lang),
      vehicleLabel: vLabel,
      msg: lang === 'ar'
        ? `${vLabel} — حادث مفتوح (درجة الجسامة: ${a.severity})`
        : `${vLabel} — open accident case (${a.severity} severity, status: ${a.status})`
    });
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Executive Dashboard Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--panel)] border border-[var(--border)] rounded-2xl p-5 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent)] uppercase tracking-wider">
            <Activity className="w-4 h-4" />
            <span>{t('executiveAnalytics')}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-[var(--text)]">
            {lang === 'ar' ? 'التقرير والإحصائيات الشاملة للأسطول' : 'Total Fleet Performance Analytics'}
          </h2>
          <p className="text-xs text-[var(--text-dim)] max-w-2xl">
            {t('executiveSubtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Provider Filter */}
          <div className="flex items-center gap-1.5 bg-[var(--panel-2)] border border-[var(--border)] px-3 py-1.5 rounded-lg text-xs font-semibold">
            <Filter className="w-3.5 h-3.5 text-[var(--accent)]" />
            <select
              value={selectedCompanyFilter}
              onChange={e => setSelectedCompanyFilter(e.target.value)}
              className="bg-transparent text-[var(--text)] focus:outline-hidden text-xs cursor-pointer"
            >
              <option value="all">{t('allCompanies')}</option>
              {COMPANIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onExportPdf}
            className="inline-flex items-center gap-1.5 bg-[var(--accent)] hover:brightness-110 text-[#1A1200] px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all active:scale-98 shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>{t('exportFullReport')}</span>
          </button>
        </div>
      </div>

      {/* Top Executive KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Fleet Health Score */}
        <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-4.5 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-dim)] uppercase tracking-wider">
              {t('fleetHealthScore')}
            </span>
            <div className={`p-2 rounded-lg ${healthScore >= 80 ? 'bg-[var(--ok)]/15 text-[var(--ok)]' : 'bg-[var(--warn)]/15 text-[var(--warn)]'}`}>
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-mono-code text-[var(--text)]">
                {healthScore}%
              </span>
              <span className={`text-xs font-bold ${healthScore >= 80 ? 'text-[var(--ok)]' : 'text-[var(--warn)]'}`}>
                {healthScore >= 80 ? (lang === 'ar' ? 'ممتاز' : 'Optimal') : (lang === 'ar' ? 'يتطلب انتباه' : 'Attention Needed')}
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-[var(--panel-2)] rounded-full h-2 mt-2.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${healthScore >= 80 ? 'bg-[var(--ok)]' : 'bg-[var(--warn)]'}`}
                style={{ width: `${healthScore}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 2: Utilization Rate */}
        <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-4.5 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-dim)] uppercase tracking-wider">
              {t('operationalEfficiency')}
            </span>
            <div className="p-2 rounded-lg bg-[var(--accent)]/15 text-[var(--accent)]">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-mono-code text-[var(--text)]">
                {utilizationRate}%
              </span>
              <span className="text-xs text-[var(--text-dim)] font-mono-code">
                ({activeReleasesCount} / {totalVehiclesCount} {lang === 'ar' ? 'مركبة مستلمة' : 'released'})
              </span>
            </div>
            <div className="w-full bg-[var(--panel-2)] rounded-full h-2 mt-2.5 overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                style={{ width: `${utilizationRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 3: Total Logged Odometer */}
        <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-4.5 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-dim)] uppercase tracking-wider">
              {t('totalOdometerLogged')}
            </span>
            <div className="p-2 rounded-lg bg-[#4FA3D1]/15 text-[#4FA3D1]">
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold font-mono-code text-[var(--text)]">
              {totalOdometer.toLocaleString()} <span className="text-xs font-normal text-[var(--text-faint)]">KM</span>
            </div>
            <div className="text-[11px] text-[var(--text-dim)] mt-1 font-mono-code">
              {t('avgMileage')}: <span className="font-bold text-[var(--text)]">{avgOdometer.toLocaleString()} KM</span>
            </div>
          </div>
        </div>

        {/* KPI 4: Financial & Risk Exposure */}
        <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-4.5 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-dim)] uppercase tracking-wider">
              {t('costSummary')}
            </span>
            <div className="p-2 rounded-lg bg-[var(--danger)]/15 text-[var(--danger)]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold font-mono-code text-[var(--text)]">
              {totalFleetCost.toLocaleString()} <span className="text-xs font-normal text-[var(--text-faint)]">SAR</span>
            </div>
            <div className="flex items-center gap-2 text-[10.5px] text-[var(--text-dim)] mt-1">
              <span>{lang === 'ar' ? 'صيانة:' : 'Maint:'} <strong className="text-[var(--text)]">{totalMaintCost.toLocaleString()}</strong></span>
              <span>•</span>
              <span>{lang === 'ar' ? 'حوادث:' : 'Accidents:'} <strong className="text-[var(--text)]">{totalAccidentCost.toLocaleString()}</strong></span>
            </div>
          </div>
        </div>

      </div>

      {/* Main Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Chart 1: Provider Allocation Bar Chart (Takes 2 Cols) */}
        <div className="lg:col-span-2 bg-[var(--panel)] border border-[var(--border)] rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[var(--accent)]" />
              <h3 className="text-sm font-bold text-[var(--text)] font-display">
                {t('providerBreakdown')}
              </h3>
            </div>
            <span className="text-[11px] text-[var(--text-faint)] font-mono-code">
              {COMPANIES.length} {lang === 'ar' ? 'شركات تأجير' : 'Providers'}
            </span>
          </div>

          <div className="w-full h-64 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={providerChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: 'var(--text-dim)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text-dim)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--panel)',
                    borderColor: 'var(--border)',
                    borderRadius: '10px',
                    color: 'var(--text)',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="Total" fill="var(--accent)" radius={[4, 4, 0, 0]} name={lang === 'ar' ? 'إجمالي المركبات' : 'Total Vehicles'} />
                <Bar dataKey="Active" fill="#10B981" radius={[4, 4, 0, 0]} name={lang === 'ar' ? 'مستلمة بالعمليات' : 'Active Released'} />
                <Bar dataKey="Maintenance" fill="#3B82F6" radius={[4, 4, 0, 0]} name={lang === 'ar' ? 'تحت الصيانة' : 'In Maintenance'} />
                <Bar dataKey="Accidents" fill="#EF4444" radius={[4, 4, 0, 0]} name={lang === 'ar' ? 'حوادث مفتوحة' : 'Open Accidents'} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Fleet Status Donut Chart (Takes 1 Col) */}
        <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
            <div className="flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-[#B47EE5]" />
              <h3 className="text-sm font-bold text-[var(--text)] font-display">
                {t('fleetStatus')}
              </h3>
            </div>
            <span className="text-[11px] text-[var(--text-faint)] font-mono-code">
              {totalVehiclesCount} {lang === 'ar' ? 'مركبة' : 'Total'}
            </span>
          </div>

          <div className="w-full h-52 flex items-center justify-center">
            {statusDonutData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDonutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusDonutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--panel)',
                      borderColor: 'var(--border)',
                      borderRadius: '8px',
                      color: 'var(--text)',
                      fontSize: '11px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-[var(--text-faint)] text-center">No data available</div>
            )}
          </div>

          {/* Custom Donut Legend */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border-soft)] text-[11px]">
            {statusDonutData.map(item => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[var(--text-dim)] truncate">{item.name}:</span>
                <span className="font-bold text-[var(--text)] font-mono-code">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Secondary Grid: Condition & Top Odometer Mileage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Returned Vehicles Technical Condition */}
        <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[var(--ok)]" />
              <h3 className="text-sm font-bold text-[var(--text)] font-display">
                {t('conditionDistribution')}
              </h3>
            </div>
            <span className="text-[11px] text-[var(--text-faint)] font-mono-code">
              {filteredReturns.length} {lang === 'ar' ? 'سجل إرجاع' : 'Returns Logged'}
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {conditionData.map(item => {
              const pct = filteredReturns.length > 0 ? Math.round((item.count / filteredReturns.length) * 100) : 0;
              return (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text)]">{item.name}</span>
                    <span className="font-mono-code text-[var(--text-dim)] font-bold">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-[var(--panel-2)] rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: item.fill }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mileage Leaderboard (Top 5 Vehicles by Odometer) */}
        <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-[var(--accent)]" />
              <h3 className="text-sm font-bold text-[var(--text)] font-display">
                {t('mileageLeaderboard')}
              </h3>
            </div>
            <span className="text-[11px] text-[var(--text-faint)] font-mono-code">
              {topMileageVehicles.length} {lang === 'ar' ? 'مركبة' : 'Vehicles'}
            </span>
          </div>

          <div className="divide-y divide-[var(--border-soft)]">
            {topMileageVehicles.length === 0 ? (
              <div className="text-xs text-[var(--text-faint)] py-4 text-center">
                {lang === 'ar' ? 'لا توجد قراءات عداد مسجلة بعد' : 'No odometer readings recorded yet'}
              </div>
            ) : (
              topMileageVehicles.map((item, idx) => (
                <div key={item.vehicle.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[var(--raise)] border border-[var(--border)] text-[var(--text-dim)] font-mono-code font-bold text-[10px] flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="font-bold text-[var(--text)] font-mono-code">
                        {item.vehicle.plate}
                      </div>
                      <div className="text-[11px] text-[var(--text-faint)]">
                        {item.vehicle.make} {item.vehicle.model} ({item.vehicle.company})
                      </div>
                    </div>
                  </div>

                  <div className="text-end">
                    <div className="font-mono-code font-extrabold text-[var(--accent)] text-sm">
                      {item.maxReading.toLocaleString()} KM
                    </div>
                    <div className="text-[10px] text-[var(--text-faint)]">
                      {fmtDate(item.date, lang)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Automated Executive Operational Insights Section */}
      <div className="bg-gradient-to-r from-[var(--panel)] via-[var(--panel-2)] to-[var(--panel)] border border-[var(--accent)]/30 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent)] uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>{t('executiveInsightsTitle')}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {insights.map((text, idx) => (
            <div
              key={idx}
              className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-3.5 text-xs text-[var(--text)] leading-relaxed flex items-start gap-2.5 shadow-2xs"
            >
              <div className="w-2 h-2 rounded-full bg-[var(--accent)] mt-1.5 shrink-0" />
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Operational Critical Alerts Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-[var(--text-dim)] uppercase tracking-wider">
            {t('alertsTitle')} ({alerts.length})
          </h3>
        </div>

        {alerts.length === 0 ? (
          <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-5 text-center text-xs text-[var(--text-faint)] flex items-center justify-center gap-2 shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-[var(--ok)]" />
            <span>{t('noAlerts')}</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {alerts.map(item => (
              <div
                key={item.id}
                className={`flex items-center gap-3 bg-[var(--panel)] border border-[var(--border)] rounded-xl p-3 text-xs transition-colors shadow-2xs ${
                  item.danger ? 'border-s-4 border-s-[var(--danger)]' : 'border-s-4 border-s-[var(--warn)]'
                }`}
              >
                {item.danger ? (
                  <ShieldAlert className="w-4 h-4 text-[var(--danger)] shrink-0" />
                ) : (
                  <Clock className="w-4 h-4 text-[var(--warn)] shrink-0" />
                )}

                <span className="font-mono-code text-[10.5px] text-[var(--text-dim)] whitespace-nowrap bg-[var(--panel-2)] px-2 py-0.5 rounded border border-[var(--border)]">
                  {item.tag}
                </span>

                <span className="flex-1 text-[var(--text)] leading-relaxed">
                  {item.msg}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
