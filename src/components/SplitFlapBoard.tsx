import React from 'react';
import { FleetData } from '../types';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

interface SplitFlapBoardProps {
  data: FleetData;
}

export const SplitFlapBoard: React.FC<SplitFlapBoardProps> = ({ data }) => {
  const { t } = useThemeLanguage();

  const totalVehicles = data.vehicles.length;
  const released = data.releases.filter(r => r.status === 'Out').length;
  const returnedCount = (data.returns || []).length;
  const openMaint = data.maintenance.filter(m => m.status !== 'Completed').length;
  const openAcc = data.accidents.filter(a => a.status !== 'Closed').length;

  const cells = [
    { label: t('totalVehicles'), value: totalVehicles },
    { label: t('activeReleases'), value: released },
    { label: t('returns'), value: returnedCount },
    { label: t('maintenancePending'), value: openMaint },
    { label: t('accidentsReported'), value: openAcc },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-px bg-[var(--border)] border border-[var(--border)] rounded-xl overflow-hidden mb-6 shadow-md">
      {cells.map((cell, idx) => (
        <div key={idx} className="bg-[var(--panel)] p-4 relative flex flex-col justify-between min-h-[90px]">
          {/* Subtle line split simulating flap display */}
          <div className="absolute inset-x-0 top-1/2 h-[1px] bg-current opacity-5 pointer-events-none" />
          
          <div className="text-[10.5px] font-semibold tracking-wider uppercase text-[var(--text-faint)] mb-2">
            {cell.label}
          </div>
          <div className="font-mono-code font-bold text-3xl text-[var(--accent)] tracking-wider">
            {String(cell.value).padStart(2, '0')}
          </div>
        </div>
      ))}
    </div>
  );
};
