import React from 'react';
import { Company, COMPANIES, COMPANY_COLORS } from '../types';
import { Search } from 'lucide-react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';
import { translateCompany } from '../utils/i18n';

interface CompanyFilterChipsProps {
  activeFilter: string;
  onSelectFilter: (co: string) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export const CompanyFilterChips: React.FC<CompanyFilterChipsProps> = ({
  activeFilter,
  onSelectFilter,
  searchQuery = '',
  onSearchChange,
}) => {
  const { lang, t } = useThemeLanguage();
  const filters = ['All', ...COMPANIES];

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
      {/* Chips */}
      <div className="flex gap-2 flex-wrap">
        {filters.map(co => {
          const isActive = activeFilter === co;
          const color = co !== 'All' ? COMPANY_COLORS[co as Company] : null;

          return (
            <button
              key={co}
              type="button"
              onClick={() => onSelectFilter(co)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-all ${
                isActive
                  ? 'bg-[var(--raise)] text-[var(--text)] border-[var(--accent)] font-semibold shadow-xs'
                  : 'bg-[var(--panel)] text-[var(--text-dim)] border-[var(--border)] hover:bg-[var(--raise)] hover:text-[var(--text)]'
              }`}
            >
              {color && (
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: color }}
                />
              )}
              <span>{translateCompany(co, lang)}</span>
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      {onSearchChange && (
        <div className="relative min-w-[220px]">
          <Search className={`w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 text-[var(--text-faint)] ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className={`w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] placeholder-[var(--text-faint)] text-xs py-1.5 rounded-lg focus:outline-hidden focus:border-[var(--accent)] ${
              lang === 'ar' ? 'pr-8 pl-3' : 'pl-8 pr-3'
            }`}
          />
        </div>
      )}
    </div>
  );
};
