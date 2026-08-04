import React, { useState } from 'react';
import { OdometerRecord, Vehicle } from '../types';
import { CompanyBadge } from './CompanyBadge';
import { CompanyFilterChips } from './CompanyFilterChips';
import { Plus, Download, Edit2, Trash2, Gauge } from 'lucide-react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

interface OdometerViewProps {
  odometer: OdometerRecord[];
  vehicles: Vehicle[];
  companyFilter: string;
  setCompanyFilter: (co: string) => void;
  onAdd: () => void;
  onEdit: (record: OdometerRecord) => void;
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

export const OdometerView: React.FC<OdometerViewProps> = ({
  odometer,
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

  // Compute mileage deltas by sorting per vehicle chronologically
  const sortedByDate = [...odometer].sort((a, b) =>
    a.vehicleId === b.vehicleId
      ? new Date(a.date).getTime() - new Date(b.date).getTime()
      : 0
  );

  const deltaMap: Record<string, number | null> = {};
  const lastReadingByVehicle: Record<string, number> = {};

  sortedByDate.forEach(o => {
    const prev = lastReadingByVehicle[o.vehicleId];
    deltaMap[o.id] = prev !== undefined ? o.reading - prev : null;
    lastReadingByVehicle[o.vehicleId] = o.reading;
  });

  // Display reverse-chronological
  let displayRows = [...odometer].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (companyFilter !== 'All') {
    displayRows = displayRows.filter(o => {
      const v = getVehicle(o.vehicleId);
      return v && v.company === companyFilter;
    });
  }

  if (search.trim()) {
    const q = search.toLowerCase();
    displayRows = displayRows.filter(o => {
      const v = getVehicle(o.vehicleId);
      const vText = v ? `${v.plate} ${v.make} ${v.model}`.toLowerCase() : '';
      return (
        vText.includes(q) ||
        (o.recordedBy && o.recordedBy.toLowerCase().includes(q)) ||
        (o.notes && o.notes.toLowerCase().includes(q))
      );
    });
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-[var(--text)]">{t('odometer')}</h2>
          <p className="text-sm text-[var(--text-dim)]">
            {t('appSubtitle')}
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
            <span>{t('addOdometer')}</span>
          </button>
        </div>
      </div>

      <CompanyFilterChips
        activeFilter={companyFilter}
        onSelectFilter={setCompanyFilter}
        searchQuery={search}
        onSearchChange={setSearch}
      />

      <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead>
              <tr className="bg-[var(--panel-2)] border-b border-[var(--border)] text-[var(--text-faint)] uppercase text-[10.5px] font-semibold tracking-wider">
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('vehicles')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('company')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('date')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('reading')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{lang === 'ar' ? 'التغير عن السابقة' : 'Change Since Last'}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('recordedBy')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-end">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {displayRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[var(--text-faint)]">
                    <div className="flex flex-col items-center gap-2">
                      <Gauge className="w-8 h-8 opacity-40" />
                      <p className="text-sm font-medium">{t('noDataFound')}</p>
                      <button
                        type="button"
                        onClick={onAdd}
                        className="text-xs text-[var(--accent)] hover:underline mt-1 cursor-pointer"
                      >
                        + {t('addOdometer')}
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                displayRows.map(o => {
                  const v = getVehicle(o.vehicleId);
                  const vehicleText = v
                    ? `${v.plate} · ${[v.make, v.model].filter(Boolean).join(' ')}`
                    : '—';
                  const delta = deltaMap[o.id];

                  return (
                    <tr key={o.id} className="hover:bg-[var(--table-hover)] transition-colors">
                      <td className="py-3 px-3.5 text-[var(--text)] font-medium">
                        {vehicleText}
                      </td>
                      <td className="py-3 px-3.5">
                        <CompanyBadge company={v?.company} />
                      </td>
                      <td className="py-3 px-3.5 font-mono-code text-[var(--text-dim)]">
                        {fmtDate(o.date, lang)}
                      </td>
                      <td className="py-3 px-3.5 font-mono-code text-[var(--text)] font-semibold">
                        {Number(o.reading).toLocaleString()} {lang === 'ar' ? 'كم' : 'km'}
                      </td>
                      <td className="py-3 px-3.5 font-mono-code">
                        {delta !== null && delta !== undefined ? (
                          <span className={delta > 0 ? 'text-[var(--ok)] font-medium' : 'text-[var(--text-dim)]'}>
                            {delta >= 0 ? '+' : ''}{delta.toLocaleString()} {lang === 'ar' ? 'كم' : 'km'}
                          </span>
                        ) : (
                          <span className="text-[var(--text-faint)]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3.5 text-[var(--text-dim)]">
                        {o.recordedBy || '—'}
                      </td>
                      <td className="py-3 px-3.5 text-end">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEdit(o)}
                            title={t('edit')}
                            className="w-7 h-7 rounded border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] hover:border-[var(--accent)] flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(o.id)}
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
