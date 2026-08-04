import React, { useState } from 'react';
import { Vehicle } from '../types';
import { CompanyBadge, StatusPill } from './CompanyBadge';
import { CompanyFilterChips } from './CompanyFilterChips';
import { Plus, Download, Edit2, Trash2, Car } from 'lucide-react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

interface VehiclesViewProps {
  vehicles: Vehicle[];
  companyFilter: string;
  setCompanyFilter: (co: string) => void;
  onAdd: () => void;
  onEdit: (vehicle: Vehicle) => void;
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

export const VehiclesView: React.FC<VehiclesViewProps> = ({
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

  let filtered = vehicles;
  if (companyFilter !== 'All') {
    filtered = filtered.filter(v => v.company === companyFilter);
  }
  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      v =>
        v.plate.toLowerCase().includes(q) ||
        v.make.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        (v.employeeName && v.employeeName.toLowerCase().includes(q)) ||
        (v.projectName && v.projectName.toLowerCase().includes(q))
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-[var(--text)]">{t('vehicles')}</h2>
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
            <span>{t('addVehicle')}</span>
          </button>
        </div>
      </div>

      <CompanyFilterChips
        activeFilter={companyFilter}
        onSelectFilter={setCompanyFilter}
        searchQuery={search}
        onSearchChange={setSearch}
      />

      {/* Table */}
      <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead>
              <tr className="bg-[var(--panel-2)] border-b border-[var(--border)] text-[var(--text-faint)] uppercase text-[10.5px] font-semibold tracking-wider">
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('plateNumber')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('company')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('driver')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('project')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('makeModel')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('year')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('mobile')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('releasedDate')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('status')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('notes')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-end">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-[var(--text-faint)]">
                    <div className="flex flex-col items-center gap-2">
                      <Car className="w-8 h-8 opacity-40" />
                      <p className="text-sm font-medium">{t('noDataFound')}</p>
                      <button
                        type="button"
                        onClick={onAdd}
                        className="text-xs text-[var(--accent)] hover:underline mt-1 cursor-pointer"
                      >
                        + {t('addVehicle')}
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(v => (
                  <tr key={v.id} className="hover:bg-[var(--table-hover)] transition-colors">
                    <td className="py-3 px-3.5 font-mono-code font-semibold text-[var(--text)]">
                      {v.plate}
                    </td>
                    <td className="py-3 px-3.5">
                      <CompanyBadge company={v.company} />
                    </td>
                    <td className="py-3 px-3.5 text-[var(--text)]">
                      {v.employeeName || '—'}
                    </td>
                    <td className="py-3 px-3.5 text-[var(--text-dim)] text-[11.5px]">
                      {v.projectName || '—'}
                    </td>
                    <td className="py-3 px-3.5 text-[var(--text)]">
                      {[v.make, v.model].filter(Boolean).join(' ') || '—'}
                    </td>
                    <td className="py-3 px-3.5 font-mono-code text-[var(--text-dim)]">
                      {v.year || '—'}
                    </td>
                    <td className="py-3 px-3.5 font-mono-code text-[var(--text-dim)]">
                      {v.mobileNo || '—'}
                    </td>
                    <td className="py-3 px-3.5 font-mono-code text-[var(--text-dim)]">
                      {fmtDate(v.releasedDate, lang)}
                    </td>
                    <td className="py-3 px-3.5">
                      <StatusPill status={v.status} />
                    </td>
                    <td className="py-3 px-3.5 text-[var(--text-dim)] text-[11.5px] max-w-[160px] truncate">
                      {v.notes || '—'}
                    </td>
                    <td className="py-3 px-3.5 text-end">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEdit(v)}
                          title={t('edit')}
                          className="w-7 h-7 rounded border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] hover:border-[var(--accent)] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(v.id)}
                          title={t('delete')}
                          className="w-7 h-7 rounded border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--danger)] hover:border-[var(--danger)] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
