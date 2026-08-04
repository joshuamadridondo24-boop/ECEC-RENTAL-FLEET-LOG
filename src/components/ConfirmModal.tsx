import React from 'react';
import { AlertTriangle, RotateCcw, X, Trash2 } from 'lucide-react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText: string;
  type?: 'reset' | 'delete';
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  type = 'reset',
}) => {
  const { lang, t } = useThemeLanguage();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-[var(--panel)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-5 bg-[var(--panel-2)] border-b border-[var(--border)] flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              type === 'reset'
                ? 'bg-amber-500/15 border border-amber-500/30 text-amber-500'
                : 'bg-red-500/15 border border-red-500/30 text-red-500'
            }`}>
              {type === 'reset' ? (
                <RotateCcw className="w-5 h-5" />
              ) : (
                <Trash2 className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--text)] font-display">
                {title}
              </h3>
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

        {/* Body */}
        <div className="p-6">
          <p className="text-xs text-[var(--text-dim)] leading-relaxed">
            {message}
          </p>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[var(--panel-2)] border-t border-[var(--border)] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[var(--text-dim)] hover:text-[var(--text)] bg-[var(--raise)] border border-[var(--border)] rounded-xl cursor-pointer transition-colors"
          >
            {t('cancel')}
          </button>

          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 text-xs font-bold rounded-xl cursor-pointer transition-all shadow-md active:scale-98 flex items-center gap-2 ${
              type === 'reset'
                ? 'bg-[var(--accent)] text-[#1A1200] hover:brightness-110'
                : 'bg-[var(--danger)] text-white hover:brightness-110'
            }`}
          >
            {type === 'reset' ? (
              <RotateCcw className="w-3.5 h-3.5" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            <span>{confirmText}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
