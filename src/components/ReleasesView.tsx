import React, { useState } from 'react';
import { ReleaseRecord, Vehicle } from '../types';
import { CompanyBadge, StatusPill } from './CompanyBadge';
import { CompanyFilterChips } from './CompanyFilterChips';
import { Plus, Download, Edit2, Trash2, ArrowRightLeft, RotateCcw } from 'lucide-react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

interface ReleasesViewProps {
  releases: ReleaseRecord[];
  vehicles: Vehicle[];
  companyFilter: string;
  setCompanyFilter: (co: string) => void;
  onAdd: () => void;
  onEdit: (record: ReleaseRecord) => void;
  onDelete: (id: string) => void;
  onExportPdf: () => void;
  onProcessReturn?: (record: ReleaseRecord) => void;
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

export const ReleasesView: React.FC<ReleasesViewProps> = ({
  releases,
  vehicles,
  companyFilter,
  setCompanyFilter,
  onAdd,
  onEdit,
  onDelete,
  onExportPdf,
  onProcessReturn,
}) => {
  const [search, setSearch] = useState('');
  const { lang, t } = useThemeLanguage();

  const getVehicle = (id: string) => vehicles.find(v => v.id === id);

  let filtered = releases;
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
        r.releasedTo.toLowerCase().includes(q) ||
        (r.department && r.department.toLowerCase().includes(q)) ||
        (r.purpose && r.purpose.toLowerCase().includes(q))
      );
    });
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-[var(--text)]">{t('releases')}</h2>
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
            <span>{t('addRelease')}</span>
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
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('driver')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('project')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('releasedDate')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('expectedReturn')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-start">{t('status')}</th>
                <th className="py-3 px-3.5 whitespace-nowrap text-end">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[var(--text-faint)]">
                    <div className="flex flex-col items-center gap-2">
                      <ArrowRightLeft className="w-8 h-8 opacity-40" />
                      <p className="text-sm font-medium">{t('noDataFound')}</p>
                      <button
                        type="button"
                        onClick={onAdd}
                        className="text-xs text-[var(--accent)] hover:underline mt-1 cursor-pointer"
                      >
                        + {t('addRelease')}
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
                      <td className="py-3 px-3.5 text-[var(--text)] font-medium">
                        {vehicleText}
                      </td>
                      <td className="py-3 px-3.5">
                        <CompanyBadge company={v?.company} />
                      </td>
                      <td className="py-3 px-3.5 text-[var(--text)]">
                        {r.releasedTo}
                      </td>
                      <td className="py-3 px-3.5 text-[var(--text-dim)]">
                        {r.department || '—'}
                      </td>
                      <td className="py-3 px-3.5 font-mono-code text-[var(--text-dim)]">
                        {fmtDate(r.releaseDate, lang)}
                      </td>
                      <td className="py-3 px-3.5 font-mono-code text-[var(--text-dim)]">
                        {fmtDate(r.expectedReturn, lang)}
                      </td>
                      <td className="py-3 px-3.5">
                        <StatusPill status={r.status} />
                      </td>
                      <td className="py-3 px-3.5 text-end">
                        <div className="flex justify-end gap-1.5">
                          {r.status === 'Out' && onProcessReturn && (
                            <button
                              type="button"
                              onClick={() => onProcessReturn(r)}
                              title={t('returnVehicle')}
                              className="px-2 py-1 rounded bg-[var(--accent)]/15 border border-[var(--accent)]/30 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#1A1200] flex items-center gap-1 text-[11px] font-semibold cursor-pointer transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">{t('returnVehicle')}</span>
                            </button>
                          )}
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
