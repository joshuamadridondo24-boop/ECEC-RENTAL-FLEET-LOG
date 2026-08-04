import React from 'react';
import { FleetData, COMPANIES, AlertItem } from '../types';
import { CompanyBadge } from './CompanyBadge';
import { Download, ShieldAlert, Clock, CheckCircle2 } from 'lucide-react';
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

  // Compute provider stats
  const providerStats = COMPANIES.map(co => {
    const vCount = data.vehicles.filter(v => v.company === co).length;
    const relCount = data.releases.filter(r => {
      const v = data.vehicles.find(item => item.id === r.vehicleId);
      return v && v.company === co && r.status === 'Out';
    }).length;
    const retCount = (data.returns || []).filter(ret => {
      const v = data.vehicles.find(item => item.id === ret.vehicleId);
      return v && v.company === co;
    }).length;
    const maintCount = data.maintenance.filter(m => {
      const v = data.vehicles.find(item => item.id === m.vehicleId);
      return v && v.company === co && m.status !== 'Completed';
    }).length;
    const accCount = data.accidents.filter(a => {
      const v = data.vehicles.find(item => item.id === a.vehicleId);
      return v && v.company === co && a.status !== 'Closed';
    }).length;

    return { company: co, vCount, relCount, retCount, maintCount, accCount };
  });

  // Build Alert items
  const alerts: AlertItem[] = [];

  // Maintenance alerts
  data.maintenance.forEach(m => {
    if (m.status === 'Completed' || !m.nextDue) return;
    const d = daysUntil(m.nextDue);
    const v = data.vehicles.find(item => item.id === m.vehicleId);
    const vLabel = v ? `${v.plate} (${v.make} ${v.model})` : 'Vehicle';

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

  // Release return alerts
  data.releases.forEach(r => {
    if (r.status !== 'Out' || !r.expectedReturn) return;
    const d = daysUntil(r.expectedReturn);
    const v = data.vehicles.find(item => item.id === r.vehicleId);
    const vLabel = v ? `${v.plate} (${v.make} ${v.model})` : 'Vehicle';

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

  // Open accidents alerts
  data.accidents.forEach(a => {
    if (a.status === 'Closed') return;
    const v = data.vehicles.find(item => item.id === a.vehicleId);
    const vLabel = v ? `${v.plate} (${v.make} ${v.model})` : 'Vehicle';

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
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-[var(--text)]">{t('overview')}</h2>
          <p className="text-sm text-[var(--text-dim)]">
            {t('appSubtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={onExportPdf}
          className="inline-flex items-center gap-2 bg-[var(--panel-2)] hover:bg-[var(--raise)] border border-[var(--border)] text-[var(--text)] px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
        >
          <Download className="w-4 h-4 text-[var(--accent)]" />
          <span>{t('exportFullReport')}</span>
        </button>
      </div>

      {/* Provider Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {providerStats.map(stat => (
          <div
            key={stat.company}
            className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-4.5 shadow-xs hover:border-[var(--accent)] transition-colors"
          >
            <div className="flex items-center justify-between mb-3.5">
              <CompanyBadge company={stat.company} />
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="py-1">
                <div className="font-mono-code font-bold text-xl text-[var(--text)]">
                  {stat.vCount}
                </div>
                <div className="text-[11px] text-[var(--text-faint)] mt-0.5">{t('vehicles')}</div>
              </div>
              <div className="py-1">
                <div className="font-mono-code font-bold text-xl text-[var(--accent)]">
                  {stat.relCount}
                </div>
                <div className="text-[11px] text-[var(--text-faint)] mt-0.5">{t('activeReleases')}</div>
              </div>
              <div className="py-1">
                <div className="font-mono-code font-bold text-xl text-[var(--ok)]">
                  {stat.retCount}
                </div>
                <div className="text-[11px] text-[var(--text-faint)] mt-0.5">{t('returns')}</div>
              </div>
              <div className="py-1">
                <div className="font-mono-code font-bold text-xl text-[#4FA3D1]">
                  {stat.maintCount}
                </div>
                <div className="text-[11px] text-[var(--text-faint)] mt-0.5">{t('maintenancePending')}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Alerts Section */}
      <div>
        <h3 className="text-xs font-semibold text-[var(--text-dim)] uppercase tracking-wider mb-3">
          {t('alertsTitle')}
        </h3>

        {alerts.length === 0 ? (
          <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-5 text-center text-sm text-[var(--text-faint)] flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[var(--ok)]" />
            <span>{t('noAlerts')}</span>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {alerts.map(item => (
              <div
                key={item.id}
                className={`flex items-center gap-3 bg-[var(--panel)] border border-[var(--border)] rounded-lg p-3 text-xs transition-colors ${
                  item.danger ? 'border-s-4 border-s-[var(--danger)]' : 'border-s-4 border-s-[var(--warn)]'
                }`}
              >
                {item.danger ? (
                  <ShieldAlert className="w-4 h-4 text-[var(--danger)] shrink-0" />
                ) : (
                  <Clock className="w-4 h-4 text-[var(--warn)] shrink-0" />
                )}

                <span className="font-mono-code text-[11px] text-[var(--text-dim)] whitespace-nowrap bg-[var(--panel-2)] px-2 py-0.5 rounded border border-[var(--border)]">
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
