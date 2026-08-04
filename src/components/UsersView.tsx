import React, { useState } from 'react';
import { UserAccount, UserRole } from '../types';
import { Plus, Download, Copy, Check, ShieldCheck, Building2, UserCheck, Key, Edit2, Trash2, Share2, Award, ArrowRightLeft } from 'lucide-react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

interface UsersViewProps {
  users: UserAccount[];
  activeUserId: string;
  onSelectActiveUser: (userId: string) => void;
  onAddUser: () => void;
  onEditUser: (user: UserAccount) => void;
  onDeleteUser: (userId: string) => void;
  onShareHeadOffice: (user?: UserAccount) => void;
}

export const RoleBadge: React.FC<{ role: UserRole }> = ({ role }) => {
  const { t } = useThemeLanguage();

  let colorClass = 'bg-[var(--neutral)]/15 text-[var(--text-dim)] border-[var(--border)]';
  let icon = <UserCheck className="w-3 h-3 shrink-0" />;
  let label = t('userRoleManager');

  if (role === 'admin') {
    colorClass = 'bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)]/30';
    icon = <ShieldCheck className="w-3 h-3 shrink-0" />;
    label = t('userRoleAdmin');
  } else if (role === 'headoffice') {
    colorClass = 'bg-[#B47EE5]/15 text-[#B47EE5] border-[#B47EE5]/30';
    icon = <Building2 className="w-3 h-3 shrink-0" />;
    label = t('userRoleHeadOffice');
  }

  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${colorClass}`}>
      {icon}
      <span>{label}</span>
    </span>
  );
};

export const UsersView: React.FC<UsersViewProps> = ({
  users,
  activeUserId,
  onSelectActiveUser,
  onAddUser,
  onEditUser,
  onDeleteUser,
  onShareHeadOffice,
}) => {
  const { lang, t } = useThemeLanguage();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const headOfficeAccount = users.find(u => u.role === 'headoffice') || users[0];

  const handleCopyCredentials = (u: UserAccount) => {
    const text = `====================================
🏢 FLEET LOGBOOK - HEAD OFFICE ACCESS PASS
====================================
User Name: ${u.name}
Role: ${u.role === 'admin' ? 'System Admin' : u.role === 'headoffice' ? 'Head Office Executive' : 'Fleet Manager'}
Department: ${u.department}
Email Address: ${u.email}
Access Code: ${u.accessCode || 'HO-' + u.id.slice(-4).toUpperCase()}
Portal Access: ${window.location.origin}
====================================
Registered by: ${u.registeredBy || 'System Admin'}
Date: ${u.createdAt}`;

    navigator.clipboard.writeText(text);
    setCopiedId(u.id);
    setTimeout(() => setCopiedId(null), 3000);
    onShareHeadOffice(u);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-[var(--text)] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[var(--accent)]" />
            <span>{t('users')}</span>
          </h2>
          <p className="text-sm text-[var(--text-dim)] mt-0.5">
            {lang === 'ar'
              ? 'إدارة حسابات المسؤولين، المكتب الرئيسي، وتبادل تصاريح الوصول المعتمدة'
              : 'Admin accounts registry, Head Office permissions, and access credential sharing'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {headOfficeAccount && (
            <button
              type="button"
              onClick={() => handleCopyCredentials(headOfficeAccount)}
              className="inline-flex items-center gap-1.5 bg-[#B47EE5]/15 hover:bg-[#B47EE5]/25 border border-[#B47EE5]/40 text-[#B47EE5] px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-xs"
            >
              <Share2 className="w-4 h-4" />
              <span>{t('shareHeadOffice')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onAddUser}
            className="inline-flex items-center gap-1.5 bg-[var(--accent)] hover:brightness-110 text-[#1A1200] px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all active:scale-98 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>{t('addUser')}</span>
          </button>
        </div>
      </div>

      {/* Head Office Shareable Pass Banner */}
      {headOfficeAccount && (
        <div className="bg-gradient-to-r from-[var(--panel)] via-[var(--panel-2)] to-[var(--panel)] border border-[#B47EE5]/30 rounded-xl p-4 sm:p-5 shadow-xs relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#B47EE5] uppercase tracking-wider">
                <Award className="w-4 h-4" />
                <span>{t('sharePassTitle')}</span>
              </div>
              <h3 className="text-lg font-bold text-[var(--text)]">
                {headOfficeAccount.name} ({headOfficeAccount.department})
              </h3>
              <p className="text-xs text-[var(--text-dim)]">
                {lang === 'ar'
                  ? 'تم إنشاء هذا الحساب للمشاركة مع المكتب الرئيسي لمتابعة الأسطول بوزارة / الشركة'
                  : 'Created for executive oversight and head office reporting. Share credentials directly with management.'}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-[var(--panel)] border border-[var(--border)] px-3.5 py-2 rounded-lg font-mono-code text-xs text-[var(--text)]">
              <div>
                <span className="text-[10px] text-[var(--text-faint)] block uppercase">{t('accessCode')}</span>
                <span className="font-bold text-[var(--accent)]">{headOfficeAccount.accessCode || 'HO-5820'}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopyCredentials(headOfficeAccount)}
                className="ml-2 px-2.5 py-1 bg-[var(--accent)] text-[#1A1200] rounded text-[11px] font-semibold flex items-center gap-1 hover:brightness-110 transition-colors cursor-pointer"
              >
                {copiedId === headOfficeAccount.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === headOfficeAccount.id ? 'Copied!' : t('copyCredentials')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Users Accounts Table */}
      <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl overflow-hidden shadow-xs">
        <div className="p-3.5 border-b border-[var(--border)] bg-[var(--panel-2)] flex items-center justify-between">
          <span className="text-xs font-bold text-[var(--text)]">
            {lang === 'ar' ? 'سجل الحسابات المسجلة' : 'Registered Accounts Registry'} ({users.length})
          </span>
          <span className="text-[11px] text-[var(--text-faint)]">
            {lang === 'ar' ? 'يمكن تبديل الحساب النشط أو تسجيل حسابات جديدة' : 'Click "Switch Account" to test different roles'}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead>
              <tr className="bg-[var(--panel)] border-b border-[var(--border)] text-[var(--text-faint)] uppercase text-[10.5px] font-semibold tracking-wider">
                <th className="py-3 px-3.5 text-start">{lang === 'ar' ? 'الاسم والحساب' : 'Name & Email'}</th>
                <th className="py-3 px-3.5 text-start">{lang === 'ar' ? 'الدور والترخيص' : 'Role'}</th>
                <th className="py-3 px-3.5 text-start">{lang === 'ar' ? 'القسم / الإدارة' : 'Department'}</th>
                <th className="py-3 px-3.5 text-start">{t('accessCode')}</th>
                <th className="py-3 px-3.5 text-start">{t('registeredBy')}</th>
                <th className="py-3 px-3.5 text-end">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {users.map(u => {
                const isActive = u.id === activeUserId;
                return (
                  <tr key={u.id} className={`hover:bg-[var(--table-hover)] transition-colors ${isActive ? 'bg-[var(--accent)]/5' : ''}`}>
                    <td className="py-3 px-3.5 font-medium text-[var(--text)] whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${isActive ? 'bg-[var(--accent)] text-[#1A1200]' : 'bg-[var(--raise)] text-[var(--text-dim)]'}`}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-[var(--text)] flex items-center gap-1.5">
                            <span>{u.name}</span>
                            {isActive && (
                              <span className="text-[10px] bg-[var(--accent)]/20 text-[var(--accent)] px-1.5 py-0.2 rounded font-mono-code font-bold">
                                {t('activeUser')}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[var(--text-faint)] font-mono-code">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="py-3 px-3.5 text-[var(--text-dim)] whitespace-nowrap">
                      {u.department}
                    </td>
                    <td className="py-3 px-3.5 font-mono-code text-[var(--text)] whitespace-nowrap">
                      <span className="bg-[var(--panel-2)] px-2 py-0.5 rounded border border-[var(--border)]">
                        {u.accessCode || 'ADM-01'}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-[var(--text-faint)] text-[11px] whitespace-nowrap">
                      {u.registeredBy || 'Admin'}
                    </td>
                    <td className="py-3 px-3.5 text-end whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {!isActive && (
                          <button
                            type="button"
                            onClick={() => onSelectActiveUser(u.id)}
                            className="px-2.5 py-1 rounded bg-[var(--raise)] border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] hover:border-[var(--accent)] text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <ArrowRightLeft className="w-3 h-3 text-[var(--accent)]" />
                            <span>{t('switchAccount')}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopyCredentials(u)}
                          title="Copy Pass"
                          className="w-7 h-7 rounded border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] hover:border-[#B47EE5] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          {copiedId === u.id ? <Check className="w-3.5 h-3.5 text-[var(--ok)]" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditUser(u)}
                          title={t('edit')}
                          className="w-7 h-7 rounded border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] hover:border-[var(--accent)] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteUser(u.id)}
                          title={t('delete')}
                          className="w-7 h-7 rounded border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--danger)] hover:border-[var(--danger)] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
