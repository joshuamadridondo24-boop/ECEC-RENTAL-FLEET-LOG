import React, { useState, useRef } from 'react';
import { FleetData } from '../types';
import {
  parseExcelOrCsvFile,
  parsePdfFile,
  ParsedImportResult,
  downloadSampleExcelTemplate,
  exportFleetToExcel
} from '../utils/fileImporter';
import {
  Upload,
  FileSpreadsheet,
  FileText,
  FileCode,
  X,
  Download,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  RefreshCw,
  Car,
  Wrench,
  ArrowRightLeft,
  RotateCcw,
  AlertTriangle,
  Gauge,
  Users
} from 'lucide-react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFleetData: FleetData;
  onConfirmImport: (newFleetData: FleetData, isReplace: boolean) => void;
  onImportJsonBackup: (jsonString: string) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  currentFleetData,
  onConfirmImport,
  onImportJsonBackup
}) => {
  const { lang, t } = useThemeLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ParsedImportResult['targetCategory']>('auto');
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [parsedResult, setParsedResult] = useState<ParsedImportResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    setIsLoading(true);
    setErrorMessage('');
    setParsedResult(null);

    try {
      const fileName = file.name.toLowerCase();

      // JSON backup file
      if (fileName.endsWith('.json')) {
        const text = await file.text();
        onImportJsonBackup(text);
        onClose();
        setIsLoading(false);
        return;
      }

      // Excel or CSV spreadsheet
      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv')) {
        const res = await parseExcelOrCsvFile(file, selectedCategory);
        const totalParsed =
          res.vehicles.length +
          res.maintenance.length +
          res.releases.length +
          res.returns.length +
          res.accidents.length +
          res.odometer.length +
          res.users.length;

        if (totalParsed === 0) {
          setErrorMessage(t('noRecordsParsed'));
        } else {
          setParsedResult(res);
        }
      }
      // PDF document
      else if (fileName.endsWith('.pdf')) {
        const res = await parsePdfFile(file, selectedCategory);
        const totalParsed =
          res.vehicles.length +
          res.maintenance.length +
          res.releases.length +
          res.returns.length +
          res.accidents.length +
          res.odometer.length +
          res.users.length;

        if (totalParsed === 0) {
          setErrorMessage(t('noRecordsParsed'));
        } else {
          setParsedResult(res);
        }
      } else {
        setErrorMessage(t('supportedFormats'));
      }
    } catch (err: any) {
      console.error('Error parsing import file:', err);
      setErrorMessage(err.message || 'Failed to process file format');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCommitImport = () => {
    if (!parsedResult) return;

    const isReplace = importMode === 'replace';

    const mergedData: FleetData = {
      vehicles: isReplace ? [...parsedResult.vehicles] : [...currentFleetData.vehicles, ...parsedResult.vehicles],
      maintenance: isReplace ? [...parsedResult.maintenance] : [...currentFleetData.maintenance, ...parsedResult.maintenance],
      releases: isReplace ? [...parsedResult.releases] : [...currentFleetData.releases, ...parsedResult.releases],
      returns: isReplace ? [...parsedResult.returns] : [...(currentFleetData.returns || []), ...parsedResult.returns],
      accidents: isReplace ? [...parsedResult.accidents] : [...currentFleetData.accidents, ...parsedResult.accidents],
      odometer: isReplace ? [...parsedResult.odometer] : [...currentFleetData.odometer, ...parsedResult.odometer],
      users: isReplace ? [...parsedResult.users] : [...(currentFleetData.users || []), ...parsedResult.users],
    };

    onConfirmImport(mergedData, isReplace);
    onClose();
  };

  const totalExtractedCount = parsedResult
    ? parsedResult.vehicles.length +
      parsedResult.maintenance.length +
      parsedResult.releases.length +
      parsedResult.returns.length +
      parsedResult.accidents.length +
      parsedResult.odometer.length +
      parsedResult.users.length
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-2xl bg-[var(--panel)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-[var(--panel-2)] border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent)]/15 border border-[var(--accent)]/30 text-[var(--accent)] flex items-center justify-center font-bold">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text)] font-display">
                {t('importModalTitle')}
              </h2>
              <p className="text-xs text-[var(--text-dim)]">
                {t('importModalSubtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[var(--text-faint)] hover:text-[var(--text)] hover:bg-[var(--raise)] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">

          {/* Quick Template Download Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--panel-2)] border border-[var(--border)] p-3.5 rounded-xl">
            <div className="text-xs text-[var(--text-dim)]">
              {lang === 'ar' ? 'قم بتنزيل النموذج لتجهيز أسطولك أو اصدر بياناتك إلى Excel:' : 'Need standard formatting? Download Excel import template or export fleet:'}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={downloadSampleExcelTemplate}
                className="inline-flex items-center gap-1.5 bg-[var(--raise)] hover:bg-[var(--border)] text-[var(--accent)] border border-[var(--border)] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t('downloadTemplate')}</span>
              </button>

              <button
                type="button"
                onClick={() => exportFleetToExcel(currentFleetData)}
                className="inline-flex items-center gap-1.5 bg-[var(--raise)] hover:bg-[var(--border)] text-[var(--text)] border border-[var(--border)] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
                <span>{t('exportToExcel')}</span>
              </button>
            </div>
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-dim)] mb-2">
              {t('targetCategoryLabel')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'auto', label: lang === 'ar' ? 'كشف تلقائي' : 'Auto Detect' },
                { id: 'vehicles', label: t('vehicles') },
                { id: 'maintenance', label: t('maintenance') },
                { id: 'releases', label: t('releases') },
                { id: 'returns', label: t('returns') },
                { id: 'accidents', label: t('accidents') },
                { id: 'odometer', label: t('odometer') },
                { id: 'users', label: t('users') },
              ].map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedCategory(item.id as any)}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-all text-center cursor-pointer ${
                    selectedCategory === item.id
                      ? 'bg-[var(--accent)] text-[#1A1200] border-[var(--accent)] font-bold shadow-xs'
                      : 'bg-[var(--panel-2)] text-[var(--text-dim)] border-[var(--border)] hover:bg-[var(--raise)] hover:text-[var(--text)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Drag & Drop Upload Zone */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3 ${
              dragActive
                ? 'border-[var(--accent)] bg-[var(--accent)]/10 scale-[0.99]'
                : 'border-[var(--border)] bg-[var(--panel-2)] hover:bg-[var(--raise)] hover:border-[var(--accent)]/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.pdf,.json"
              className="hidden"
              onChange={handleFileInputChange}
            />

            {isLoading ? (
              <div className="flex flex-col items-center gap-2 py-4 text-[var(--accent)]">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span className="text-xs font-semibold">{t('parsingFile')}</span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 flex items-center justify-center">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 text-red-500 flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-500 flex items-center justify-center">
                    <FileCode className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-sm font-bold text-[var(--text)]">
                    {t('dropZoneText')}
                  </div>
                  <div className="text-xs text-[var(--text-faint)]">
                    {t('supportedFormats')}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 bg-[var(--danger)]/15 border border-[var(--danger)]/30 rounded-xl text-xs text-[var(--danger)] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Parsed Result Preview */}
          {parsedResult && (
            <div className="bg-[var(--panel-2)] border border-[var(--border)] rounded-xl p-4 space-y-4 animate-fade-in">
              <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-bold text-[var(--text)]">
                    {parsedResult.fileName} — <strong className="text-[var(--accent)] font-mono-code">{totalExtractedCount}</strong> {t('recordsFound')}
                  </span>
                </div>
                <span className="text-[10.5px] uppercase font-mono-code bg-[var(--raise)] px-2 py-0.5 rounded border border-[var(--border)] text-[var(--text-dim)]">
                  {parsedResult.fileType}
                </span>
              </div>

              {/* Extracted Record Types Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono-code">
                {parsedResult.vehicles.length > 0 && (
                  <div className="bg-[var(--panel)] p-2 rounded-lg border border-[var(--border)] flex items-center justify-between">
                    <span className="text-[var(--text-dim)] flex items-center gap-1">
                      <Car className="w-3.5 h-3.5 text-[var(--accent)]" /> {t('vehicles')}
                    </span>
                    <strong className="text-[var(--text)]">{parsedResult.vehicles.length}</strong>
                  </div>
                )}
                {parsedResult.maintenance.length > 0 && (
                  <div className="bg-[var(--panel)] p-2 rounded-lg border border-[var(--border)] flex items-center justify-between">
                    <span className="text-[var(--text-dim)] flex items-center gap-1">
                      <Wrench className="w-3.5 h-3.5 text-blue-500" /> {t('maintenance')}
                    </span>
                    <strong className="text-[var(--text)]">{parsedResult.maintenance.length}</strong>
                  </div>
                )}
                {parsedResult.releases.length > 0 && (
                  <div className="bg-[var(--panel)] p-2 rounded-lg border border-[var(--border)] flex items-center justify-between">
                    <span className="text-[var(--text-dim)] flex items-center gap-1">
                      <ArrowRightLeft className="w-3.5 h-3.5 text-amber-500" /> {t('releases')}
                    </span>
                    <strong className="text-[var(--text)]">{parsedResult.releases.length}</strong>
                  </div>
                )}
                {parsedResult.returns.length > 0 && (
                  <div className="bg-[var(--panel)] p-2 rounded-lg border border-[var(--border)] flex items-center justify-between">
                    <span className="text-[var(--text-dim)] flex items-center gap-1">
                      <RotateCcw className="w-3.5 h-3.5 text-emerald-500" /> {t('returns')}
                    </span>
                    <strong className="text-[var(--text)]">{parsedResult.returns.length}</strong>
                  </div>
                )}
                {parsedResult.accidents.length > 0 && (
                  <div className="bg-[var(--panel)] p-2 rounded-lg border border-[var(--border)] flex items-center justify-between">
                    <span className="text-[var(--text-dim)] flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-500" /> {t('accidents')}
                    </span>
                    <strong className="text-[var(--text)]">{parsedResult.accidents.length}</strong>
                  </div>
                )}
                {parsedResult.odometer.length > 0 && (
                  <div className="bg-[var(--panel)] p-2 rounded-lg border border-[var(--border)] flex items-center justify-between">
                    <span className="text-[var(--text-dim)] flex items-center gap-1">
                      <Gauge className="w-3.5 h-3.5 text-sky-500" /> {t('odometer')}
                    </span>
                    <strong className="text-[var(--text)]">{parsedResult.odometer.length}</strong>
                  </div>
                )}
                {parsedResult.users.length > 0 && (
                  <div className="bg-[var(--panel)] p-2 rounded-lg border border-[var(--border)] flex items-center justify-between">
                    <span className="text-[var(--text-dim)] flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-purple-500" /> {t('users')}
                    </span>
                    <strong className="text-[var(--text)]">{parsedResult.users.length}</strong>
                  </div>
                )}
              </div>

              {/* Mode Selection: Append vs Replace */}
              <div className="pt-2 border-t border-[var(--border-soft)] space-y-2">
                <label className="block text-xs font-semibold text-[var(--text-dim)]">
                  {lang === 'ar' ? 'طريقة الاستيراد في النظام:' : 'Select Import Mode:'}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setImportMode('append')}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                      importMode === 'append'
                        ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)] font-bold'
                        : 'bg-[var(--panel)] border-[var(--border)] text-[var(--text-dim)] hover:bg-[var(--raise)]'
                    }`}
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>{t('importAppend')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setImportMode('replace')}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                      importMode === 'replace'
                        ? 'bg-red-500/15 border-red-500/40 text-red-500 font-bold'
                        : 'bg-[var(--panel)] border-[var(--border)] text-[var(--text-dim)] hover:bg-[var(--raise)]'
                    }`}
                  >
                    <RefreshCw className="w-4 h-4 shrink-0" />
                    <span>{t('importReplace')}</span>
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[var(--panel-2)] border-t border-[var(--border)] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[var(--text-dim)] hover:text-[var(--text)] bg-[var(--raise)] border border-[var(--border)] rounded-xl cursor-pointer transition-colors"
          >
            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
          </button>

          {parsedResult && (
            <button
              type="button"
              onClick={handleCommitImport}
              className="px-5 py-2 text-xs font-bold text-[#1A1200] bg-[var(--accent)] hover:brightness-110 rounded-xl cursor-pointer transition-all shadow-md active:scale-98 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تأكيد الاستيراد للنظام' : 'Confirm & Import to Fleet'}</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
