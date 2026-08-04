import React from 'react';
import { Company, COMPANY_COLORS } from '../types';
import { useThemeLanguage } from '../context/ThemeLanguageContext';
import {
  translateCompany,
  translateVehicleStatus,
  translateMaintenanceStatus,
  translateReleaseStatus,
  translateAccidentSeverity,
  translateAccidentStatus
} from '../utils/i18n';

interface CompanyBadgeProps {
  company?: Company | string | null;
}

export const CompanyBadge: React.FC<CompanyBadgeProps> = ({ company }) => {
  const { lang } = useThemeLanguage();

  if (!company) {
    return <span className="text-[var(--text-faint)] text-xs">—</span>;
  }

  const color = COMPANY_COLORS[company as Company] || 'var(--text-dim)';

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)]">
      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
      <span>{translateCompany(company, lang)}</span>
    </span>
  );
};

export const StatusPill: React.FC<{ status: string; variant?: 'ok' | 'warn' | 'danger' | 'neutral' }> = ({ status, variant }) => {
  const { lang } = useThemeLanguage();

  let colorStyle = 'bg-[var(--neutral)]/15 text-[var(--text-dim)]';

  if (variant === 'ok' || ['Active', 'Completed', 'Returned', 'Closed'].includes(status)) {
    colorStyle = 'bg-[var(--ok)]/15 text-[var(--ok)] border border-[var(--ok)]/30';
  } else if (variant === 'warn' || ['In Maintenance', 'In Progress', 'Out', 'Under Repair', 'Scheduled', 'Moderate'].includes(status)) {
    colorStyle = 'bg-[var(--warn)]/15 text-[var(--warn)] border border-[var(--warn)]/30';
  } else if (variant === 'danger' || ['In Accident', 'Reported', 'Major', 'Overdue'].includes(status)) {
    colorStyle = 'bg-[var(--danger)]/15 text-[var(--danger)] border border-[var(--danger)]/30';
  }

  // Get localized text for status
  let displayStatus = status;
  if (['Active', 'Released', 'In Maintenance', 'In Accident', 'Retired'].includes(status)) {
    displayStatus = translateVehicleStatus(status as any, lang);
  } else if (['Scheduled', 'In Progress', 'Completed'].includes(status)) {
    displayStatus = translateMaintenanceStatus(status as any, lang);
  } else if (['Out', 'Returned'].includes(status)) {
    displayStatus = translateReleaseStatus(status as any, lang);
  } else if (['Minor', 'Moderate', 'Major'].includes(status)) {
    displayStatus = translateAccidentSeverity(status as any, lang);
  } else if (['Reported', 'Under Repair', 'Closed'].includes(status)) {
    displayStatus = translateAccidentStatus(status as any, lang);
  }

  return (
    <span className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full tracking-wide whitespace-nowrap ${colorStyle}`}>
      {displayStatus}
    </span>
  );
};
