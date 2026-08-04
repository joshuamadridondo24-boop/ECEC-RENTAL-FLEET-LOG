import React, { useState } from 'react';
import { ReturnRecord, Vehicle, ReturnCondition, FuelLevel } from '../types';
import { CompanyBadge } from './CompanyBadge';
import { CompanyFilterChips } from './CompanyFilterChips';
import { Plus, Download, Edit2, Trash2, RotateCcw, CheckCircle2, Wrench, Fuel, Gauge, AlertCircle } from 'lucide-react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';
import { translateReturnCondition, translateFuelLevel } from '../utils/i18n';

interface ReturnedViewProps {
  returns: ReturnRecord[];
  vehicles: Vehicle[];
  companyFilter: string;
  setCompanyFilter: (co: string) => void;
  onAdd: () => void;
  onEdit: (record: ReturnRecord) => void;
  onDelete: (id: string) => void;
  onExportPdf: () => void;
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

export const ConditionBadge: React.FC<{ condition?: ReturnCondition }> = ({ condition }) => {
  const { lang } = useThemeLanguage();
  if (!condition) return <span className="text-[var(--text-faint)] text-xs">—</span>;

  let colorClass = 'bg-[var(--neutral)]/15 text-[var(--text-dim)] border-[var(--border)]';
  if (condition === 'Excellent' || condition === 'Good') {
    colorClass = 'bg-[var(--ok)]/15 text-[var(--ok)] border-[var(--ok)]/30';
  } else if (condition === 'Needs Service') {
    colorClass = 'bg-[var(--warn)]/15 text-[var(--warn)] border-[var(--warn)]/30';
  } else if (condition === 'Damaged') {
    colorClass = 'bg-[var(--danger)]/15 text-[var(--danger)] border-[var(--danger)]/30';
  }

  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${colorClass}`}>
      {condition === 'Excellent' || condition === 'Good' ? (
        <CheckCircle2 className="w-3 h-3 shrink-0" />
      ) : condition === 'Needs Service' ? (
        <Wrench className="w-3 h-3 shrink-0" />
      ) : (
        <AlertCircle className="w-3 h-3 shrink-0" />
      )}
      <span>{translateReturnCondition(condition, lang)}</span>
    </span>
  );
};

export const FuelBadge: React.FC<{ level?: FuelLevel }> = ({ level }) => {
  const { lang } = useThemeLanguage();
  if (!level) return <span className="text-[var(--text-faint)] text-xs">—</span>;

  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text-dim)] font-mono-code">
      <Fuel className="w-3 h-3 text-[var(--accent)] shrink-0" />
      <span>{translateFuelLevel(level, lang)}</span>
    </span>
  );
};

export const ReturnedView: React.FC<ReturnedViewProps> = ({
  returns,
  vehicles,
  companyFilter,
  setCompanyFilter,
  onAdd,
  onEdit,
  onDelete,
  onExportPdf,
}) => {
  const [search, setSearch] = useState('');
  const { lang, t } = useThemeLanguage();

  const getVehicle = (id: string) => vehicles.find(v => v.id === id);

  let filtered = returns;
  if (companyFilter !== 'All') {
    filtered = filtered.filter(r => {
      const v = getVehicle(r.vehicleId);
      return v && v.company === companyFilter;
    });
  }

  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(r => {
      const v = getVehicle(r.vehicleId);
      const vText = v ? `${v.plate} ${v.make} ${v.model}`.toLowerCase() : '';
      return (
        vText.includes(q) ||
        r.returnedBy.toLowerCase().includes(q) ||
        (r.department && r.department.toLowerCase().includes(q)) ||
        (r.receivedBy && r.receivedBy.toLowerCase().includes(q)) ||
        (r.notes && r.notes.toLowerCase().includes(q))
      );
    });
  }

  // Summary Metrics
  const totalCount = filtered.length;
  const goodConditionCount = filtered.filter(r => r.condition === 'Excellent' || r.condition === 'Good').length;
  const needsServiceCount = filtered.filter(r => r.condition === 'Needs Service' || r.condition === 'Damaged').length;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header & Main Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-[var(--text)] flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-[var(--accent)]" />
            <span>{t('returns')}</span>
          </h2>
          <p className="text-sm text-[var(--text-dim)] mt-0.5">
            {lang === 'ar' ? 'سجل فحص وتفتيش المركبات المرجعة من التأجير والاستلام' : 'Log of returned rental vehicles, inspection condition, and check-in audits'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onExportPdf}
            className="inline-flex items-center gap-1.5 bg-transparent hover:bg-[var(--raise)] border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{t('exportPdf')}</span>
          </button>
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 bg-[var(--accent)] hover:brightness-110 text-[#1A1200] px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all active:scale-98 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>{t('addReturn')}</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-[var(--text-faint)] uppercase tracking-wider">{t('totalReturned')}</div>
            <div className="font-mono-code font-bold text-2xl text-[var(--text)] mt-1">{totalCount}</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[var(--raise)] flex items-center justify-center text-[var(--accent)]">
            <RotateCcw className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-[var(--text-faint)] uppercase tracking-wider">{t('goodCondition')}</div>
            <div className="font-mono-code font-bold text-2xl text-[var(--ok)] mt-1">{goodConditionCount}</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[var(--ok)]/10 flex items-center justify-center text-[var(--ok)]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-[var(--text-faint)] uppercase tracking-wider">{t('needsService')}</div>
            <div className="font-mono-code font-bold text-2xl text-[var(--warn)] mt-1">{needsServiceCount}</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[var(--warn)]/10 flex items-center justify-center text-[var(--warn)]">
            <Wrench className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Provider Filter Chips & Search Bar */}
      <CompanyFilterChips
        activeFilter={companyFilter}
        onSelectFilter={setCompanyFilter}
        searchQuery={search}
        onSearchChange={setSearch}
      />

      {/* Main Table */}
      <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead>
              <tr className="bg-[var(--panel-2)] border-b border-[var(--border)] text-[var(--text-faint)] uppercase text-[10.5px] font-semibold tracking-wider">
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('vehicles')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('company')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('returnedBy')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('returnDate')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('odometerReading')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('fuelLevel')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('condition')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('receivedBy')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-end">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[var(--text-faint)]">
                    <div className="flex flex-col items-center gap-2">
                      <RotateCcw className="w-8 h-8 opacity-40 text-[var(--accent)]" />
                      <p className="text-sm font-medium">{t('noDataFound')}</p>
                      <button
                        type="button"
                        onClick={onAdd}
                        className="text-xs text-[var(--accent)] hover:underline mt-1 cursor-pointer"
                      >
                        + {t('addReturn')}
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(r => {
                  const v = getVehicle(r.vehicleId);
                  const vehicleText = v
                    ? `${v.plate} · ${[v.make, v.model].filter(Boolean).join(' ')}`
                    : '—';

                  return (
                    <tr key={r.id} className="hover:bg-[var(--table-hover)] transition-colors">
                      <td className="py-3 px-3.5 text-[var(--text)] font-medium whitespace-nowrap">
                        {vehicleText}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <CompanyBadge company={v?.company} />
                      </td>
                      <td className="py-3 px-3.5 text-[var(--text)] whitespace-nowrap">
                        <div>{r.returnedBy}</div>
                        {r.department && (
                          <div className="text-[10px] text-[var(--text-faint)]">{r.department}</div>
                        )}
                      </td>
                      <td className="py-3 px-3.5 font-mono-code text-[var(--text-dim)] whitespace-nowrap">
                        {fmtDate(r.returnDate, lang)}
                      </td>
                      <td className="py-3 px-3.5 font-mono-code text-[var(--text)] whitespace-nowrap">
                        {r.odometerReading ? (
                          <span className="flex items-center gap-1">
                            <Gauge className="w-3 h-3 text-[var(--text-faint)]" />
                            {Number(r.odometerReading).toLocaleString()} km
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <FuelBadge level={r.fuelLevel} />
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <ConditionBadge condition={r.condition} />
                      </td>
                      <td className="py-3 px-3.5 text-[var(--text-dim)] whitespace-nowrap">
                        {r.receivedBy || '—'}
                      </td>
                      <td className="py-3 px-3.5 text-end whitespace-nowrap">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEdit(r)}
                            title={t('edit')}
                            className="w-7 h-7 rounded border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] hover:border-[var(--accent)] flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(r.id)}
                            title={t('delete')}
                            className="w-7 h-7 rounded border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--danger)] hover:border-[var(--danger)] flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
