import React, { useRef } from 'react';
import { ViewTab } from '../types';
import { LayoutDashboard, Car, Wrench, ArrowRightLeft, RotateCcw, AlertTriangle, Gauge, Download, Upload, FileText, Sun, Moon, Languages, ShieldCheck, LogOut } from 'lucide-react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

interface SidebarProps {
  activeView: ViewTab;
  setActiveView: (view: ViewTab) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onExportFullPdf: () => void;
  onResetData: () => void;
  onImportJson: (jsonString: string) => void;
  onExportJson: () => void;
  onOpenImportModal?: () => void;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  isOpen,
  setIsOpen,
  onExportFullPdf,
  onResetData,
  onImportJson,
  onExportJson,
  onOpenImportModal,
  onLogout,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { lang, toggleLang, theme, toggleTheme, t } = useThemeLanguage();

  const navItems: { id: ViewTab; labelKey: string; icon: React.ReactNode; groupKey?: string }[] = [
    { id: 'overview', labelKey: 'overview', icon: <LayoutDashboard className="w-4 h-4 opacity-85" /> },
    { id: 'vehicles', labelKey: 'vehicles', icon: <Car className="w-4 h-4 opacity-85" /> },
    { id: 'maintenance', labelKey: 'maintenance', icon: <Wrench className="w-4 h-4 opacity-85" />, groupKey: 'maintenance' },
    { id: 'releases', labelKey: 'releases', icon: <ArrowRightLeft className="w-4 h-4 opacity-85" /> },
    { id: 'returns', labelKey: 'returns', icon: <RotateCcw className="w-4 h-4 opacity-85" /> },
    { id: 'accidents', labelKey: 'accidents', icon: <AlertTriangle className="w-4 h-4 opacity-85" /> },
    { id: 'odometer', labelKey: 'odometer', icon: <Gauge className="w-4 h-4 opacity-85" /> },
    { id: 'users', labelKey: 'users', icon: <ShieldCheck className="w-4 h-4 opacity-85 text-[#B47EE5]" /> },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (content) {
          onImportJson(content);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-xs"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`w-[240px] shrink-0 bg-[var(--panel)] border-r border-[var(--border)] p-5 flex flex-col fixed md:sticky top-0 h-screen z-50 transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand logo & Top Toggles */}
        <div className="pb-4 border-b border-[var(--border-soft)] mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-[#E8A33D] to-[#8A652A] text-[#0D1117] font-bold font-display text-base shadow-md">
              FL
            </div>

            {/* Quick Language & Theme Toggles */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleLang}
                title={t('toggleLanguage')}
                className="flex items-center gap-1 bg-[var(--raise)] hover:bg-[var(--border)] text-[var(--text)] border border-[var(--border)] px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>{lang === 'en' ? 'عربي' : 'EN'}</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                title={theme === 'dark' ? t('toggleThemeLight') : t('toggleThemeDark')}
                className="p-1.5 bg-[var(--raise)] hover:bg-[var(--border)] text-[var(--text)] border border-[var(--border)] rounded-md transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-3.5 h-3.5 text-[#E8A33D]" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[#6366F1]" />
                )}
              </button>
            </div>
          </div>

          <h1 className="text-base font-bold text-[var(--text)] tracking-tight leading-tight font-display">
            {t('appTitle')}
          </h1>
          <p className="text-[11px] text-[var(--text-faint)] tracking-wide mt-0.5">
            {t('appSubtitle')}
          </p>
        </div>

        {/* Navigation list */}
        <nav className="flex flex-col gap-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveView(item.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors text-start border cursor-pointer ${
                  isActive
                    ? 'bg-[var(--raise)] text-[var(--accent)] border-[var(--border)] font-semibold shadow-xs'
                    : 'border-transparent text-[var(--text-dim)] hover:bg-[var(--raise)] hover:text-[var(--text)]'
                }`}
              >
                {item.icon}
                <span>{t(item.labelKey as any)}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="mt-auto pt-4 border-t border-[var(--border-soft)] text-[11px] text-[var(--text-faint)] flex flex-col gap-2">
          <button
            type="button"
            onClick={onExportFullPdf}
            className="w-full flex items-center justify-center gap-1.5 bg-[var(--raise)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text)] rounded-lg py-1.5 px-2 text-[11.5px] font-medium transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{t('exportPdf')}</span>
          </button>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={onExportJson}
              title={t('exportBackup')}
              className="flex-1 flex items-center justify-center gap-1 bg-transparent hover:bg-[var(--raise)] border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] rounded-lg py-1 px-1.5 text-[11px] transition-colors cursor-pointer"
            >
              <FileText className="w-3 h-3" />
              <span>{t('exportBackup').split(' ')[0]}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onOpenImportModal) {
                  onOpenImportModal();
                } else {
                  fileInputRef.current?.click();
                }
              }}
              title={t('importBackup')}
              className="flex-1 flex items-center justify-center gap-1 bg-transparent hover:bg-[var(--raise)] border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] rounded-lg py-1 px-1.5 text-[11px] transition-colors cursor-pointer"
            >
              <Upload className="w-3 h-3 text-[var(--accent)]" />
              <span>{t('importBackup').split(' ')[0]}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.pdf,.json"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-1.5 bg-[var(--danger)]/10 hover:bg-[var(--danger)]/20 border border-[var(--danger)]/30 text-[var(--danger)] rounded-lg py-1.5 px-2 text-[11.5px] font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('logout')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onResetData();
            }}
            className="w-full flex items-center justify-center gap-1.5 bg-transparent hover:bg-[#F85149]/10 border border-[var(--border)] hover:border-[var(--danger)] text-[var(--text-dim)] hover:text-[var(--danger)] rounded-lg py-1 px-2 text-[11px] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{t('resetData')}</span>
          </button>
        </div>
      </aside>
    </>
  );
};
