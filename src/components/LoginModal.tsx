import React, { useState } from 'react';
import { UserAccount } from '../types';
import { ShieldCheck, Key, Building2, UserCheck, ArrowRight, Lock, Check, Languages, Sun, Moon } from 'lucide-react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

interface LoginModalProps {
  users: UserAccount[];
  onLogin: (user: UserAccount) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ users, onLogin }) => {
  const { lang, toggleLang, theme, toggleTheme, t } = useThemeLanguage();
  const [accessCode, setAccessCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmed = accessCode.trim().toUpperCase();
    if (!trimmed) {
      setErrorMessage(t('invalidAccessCode'));
      return;
    }

    // Match code or email
    const foundUser = users.find(u => {
      const codeMatch = u.accessCode && u.accessCode.toUpperCase() === trimmed;
      const emailMatch = u.email && u.email.toUpperCase() === trimmed;
      const idMatch = u.id && u.id.toUpperCase() === trimmed;
      return codeMatch || emailMatch || idMatch;
    });

    if (foundUser) {
      onLogin(foundUser);
    } else {
      setErrorMessage(t('invalidAccessCode'));
    }
  };

  const handleQuickSelect = (u: UserAccount) => {
    setAccessCode(u.accessCode || u.email);
    onLogin(u);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-[var(--panel)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Top bar with theme & language toggle */}
        <div className="px-5 py-3.5 bg-[var(--panel-2)] border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[var(--accent)] text-[#1A1200] flex items-center justify-center font-bold font-display text-sm">
              FL
            </div>
            <span className="font-bold text-sm text-[var(--text)] font-display">{t('appTitle')}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              className="px-2.5 py-1 text-[11px] font-semibold bg-[var(--raise)] border border-[var(--border)] rounded-md text-[var(--text)] hover:border-[var(--accent)] cursor-pointer transition-colors"
            >
              {t('toggleLanguage')}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 text-[var(--text-dim)] hover:text-[var(--text)] bg-[var(--raise)] border border-[var(--border)] rounded-md cursor-pointer transition-colors"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-[var(--accent)]" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 mx-auto rounded-full bg-[var(--accent)]/15 border border-[var(--accent)]/30 flex items-center justify-center text-[var(--accent)]">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold font-display text-[var(--text)]">
              {t('loginTitle')}
            </h2>
            <p className="text-xs text-[var(--text-dim)] max-w-xs mx-auto">
              {t('loginSubtitle')}
            </p>
          </div>

          {/* Access Code Form */}
          <form onSubmit={handleCodeSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1.5">
                {t('enterAccessCode')}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={accessCode}
                  onChange={e => {
                    setAccessCode(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder={t('accessCodePlaceholder')}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-sm px-3.5 py-2.5 pl-10 rounded-xl font-mono-code uppercase focus:outline-hidden focus:border-[var(--accent)] transition-colors placeholder:text-[var(--text-faint)]"
                />
                <Key className="w-4 h-4 text-[var(--text-faint)] absolute left-3.5 top-3" />
              </div>
              {errorMessage && (
                <p className="text-xs text-[var(--danger)] mt-1.5 font-medium">
                  {errorMessage}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-[var(--accent)] hover:brightness-110 text-[#1A1200] py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md active:scale-98"
            >
              <span>{t('loginButton')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Access Passes for Demo & Testing */}
          {users.length > 0 && (
            <div className="pt-4 border-t border-[var(--border-soft)] space-y-2.5">
              <div className="text-[11px] font-semibold text-[var(--text-faint)] uppercase tracking-wider text-center">
                {t('quickAccessTitle')}
              </div>
              <div className="grid grid-cols-1 gap-2">
                {users.map(u => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleQuickSelect(u)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl border border-[var(--border)] bg-[var(--panel-2)] hover:bg-[var(--raise)] hover:border-[var(--accent)]/50 transition-all text-start cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${u.role === 'headoffice' ? 'bg-[#B47EE5]/20 text-[#B47EE5]' : u.role === 'admin' ? 'bg-[var(--accent)]/20 text-[var(--accent)]' : 'bg-[var(--raise)] text-[var(--text)]'}`}>
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
                          <span>{u.name}</span>
                          <span className="text-[10px] text-[var(--text-faint)] font-mono-code">
                            ({u.role === 'admin' ? 'Admin' : u.role === 'headoffice' ? 'Head Office' : 'Manager'})
                          </span>
                        </div>
                        <div className="text-[10.5px] text-[var(--text-dim)]">{u.department}</div>
                      </div>
                    </div>

                    <div className="text-end">
                      <span className="font-mono-code text-[11px] font-bold text-[var(--accent)] bg-[var(--panel)] px-2 py-0.5 rounded border border-[var(--border)] group-hover:border-[var(--accent)] transition-colors">
                        {u.accessCode || 'HO-5820'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer info */}
        <div className="px-5 py-3 bg-[var(--panel-2)] border-t border-[var(--border)] text-center text-[10.5px] text-[var(--text-faint)]">
          {lang === 'ar'
            ? 'تستعمل رموز الوصول للربط والتفويض المباشر مع المكتب الرئيسي'
            : 'Access pass codes enable direct authentication for Head Office management'}
        </div>

      </div>
    </div>
  );
};
