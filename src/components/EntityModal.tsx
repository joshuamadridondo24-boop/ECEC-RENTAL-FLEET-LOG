import React, { useState, useEffect } from 'react';
import { ViewTab, Vehicle, COMPANIES } from '../types';
import { X } from 'lucide-react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';
import { translateCompany, translateVehicleStatus, translateMaintenanceStatus, translateReleaseStatus, translateAccidentSeverity, translateAccidentStatus, translateReturnCondition, translateFuelLevel } from '../utils/i18n';

interface EntityModalProps {
  entityKey: ViewTab;
  initialData?: any;
  vehicles: Vehicle[];
  onClose: () => void;
  onSave: (entityKey: ViewTab, formData: any) => void;
}

export const EntityModal: React.FC<EntityModalProps> = ({
  entityKey,
  initialData,
  vehicles,
  onClose,
  onSave,
}) => {
  const isEdit = !!initialData;
  const [form, setForm] = useState<Record<string, any>>({});
  const { lang, t } = useThemeLanguage();

  useEffect(() => {
    if (initialData) {
      setForm({ ...initialData });
    } else {
      // Default initial states
      if (entityKey === 'vehicles') {
        setForm({ company: COMPANIES[0], status: 'Active' });
      } else if (entityKey === 'maintenance') {
        setForm({
          vehicleId: vehicles[0]?.id || '',
          date: new Date().toISOString().slice(0, 10),
          type: 'Oil change',
          status: 'Scheduled',
        });
      } else if (entityKey === 'releases') {
        setForm({
          vehicleId: vehicles[0]?.id || '',
          releaseDate: new Date().toISOString().slice(0, 10),
          status: 'Out',
        });
      } else if (entityKey === 'returns') {
        setForm({
          vehicleId: vehicles[0]?.id || '',
          returnedBy: '',
          returnDate: new Date().toISOString().slice(0, 10),
          fuelLevel: 'Full',
          condition: 'Good',
        });
      } else if (entityKey === 'accidents') {
        setForm({
          vehicleId: vehicles[0]?.id || '',
          date: new Date().toISOString().slice(0, 10),
          severity: 'Minor',
          status: 'Reported',
        });
      } else if (entityKey === 'odometer') {
        setForm({
          vehicleId: vehicles[0]?.id || '',
          date: new Date().toISOString().slice(0, 10),
        });
      } else if (entityKey === 'users') {
        setForm({
          name: '',
          email: '',
          role: 'headoffice',
          department: 'Executive Head Office',
          accessCode: 'HO-' + Math.floor(1000 + Math.random() * 9000),
          createdAt: new Date().toISOString().slice(0, 10),
          registeredBy: 'Admin',
        });
      }
    }
  }, [entityKey, initialData, vehicles]);

  const handleChange = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(entityKey, form);
  };

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-start justify-center p-4 sm:p-6 z-50 overflow-y-auto animate-fade-in">
      <div className="bg-[var(--panel)] border border-[var(--border)] rounded-xl w-full max-w-lg p-5 sm:p-6 shadow-2xl my-8">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-soft)] mb-4">
          <div>
            <h3 className="text-lg font-bold font-display text-[var(--text)]">
              {isEdit ? t('modalTitleEdit') : t('modalTitleAdd')}
            </h3>
            <p className="text-xs text-[var(--text-faint)] mt-0.5">
              {t('appSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] hover:bg-[var(--raise)] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* VEHICLES FIELDS */}
          {entityKey === 'vehicles' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('plateNumber')} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="RUH 4821"
                    value={form.plate || ''}
                    onChange={e => handleChange('plate', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('company')} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <select
                    required
                    value={form.company || COMPANIES[0]}
                    onChange={e => handleChange('company', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  >
                    {COMPANIES.map(co => (
                      <option key={co} value={co}>
                        {translateCompany(co, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {lang === 'ar' ? 'الماركة' : 'Make'} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Toyota"
                    value={form.make || ''}
                    onChange={e => handleChange('make', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {lang === 'ar' ? 'الموديل' : 'Model'} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Camry"
                    value={form.model || ''}
                    onChange={e => handleChange('model', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('driver')}
                  </label>
                  <input
                    type="text"
                    placeholder={lang === 'ar' ? 'اسم السائق المعين' : 'Assigned driver'}
                    value={form.employeeName || ''}
                    onChange={e => handleChange('employeeName', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('project')}
                  </label>
                  <input
                    type="text"
                    placeholder={lang === 'ar' ? 'اسم المشروع أو القسم' : 'Project / location'}
                    value={form.projectName || ''}
                    onChange={e => handleChange('projectName', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('year')}
                  </label>
                  <input
                    type="number"
                    placeholder="2024"
                    value={form.year || ''}
                    onChange={e => handleChange('year', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('mobile')}
                  </label>
                  <input
                    type="text"
                    placeholder="05XXXXXXXX"
                    value={form.mobileNo || ''}
                    onChange={e => handleChange('mobileNo', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('releasedDate')}
                  </label>
                  <input
                    type="date"
                    value={form.releasedDate || ''}
                    onChange={e => handleChange('releasedDate', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {t('status')}
                </label>
                <select
                  value={form.status || 'Active'}
                  onChange={e => handleChange('status', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                >
                  {['Active', 'Released', 'In Maintenance', 'In Accident', 'Retired'].map(st => (
                    <option key={st} value={st}>
                      {translateVehicleStatus(st as any, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {t('notes')}
                </label>
                <textarea
                  rows={2}
                  placeholder={lang === 'ar' ? 'ملاحظات إضافية' : 'Additional remarks'}
                  value={form.notes || ''}
                  onChange={e => handleChange('notes', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                />
              </div>
            </>
          )}

          {/* MAINTENANCE FIELDS */}
          {entityKey === 'maintenance' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {t('vehicles')} <span className="text-[var(--danger)]">*</span>
                </label>
                <select
                  required
                  value={form.vehicleId || ''}
                  onChange={e => handleChange('vehicleId', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                >
                  <option value="">{t('selectVehicle')}…</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.plate} — {v.make} {v.model} ({translateCompany(v.company, lang)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('date')} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={form.date || ''}
                    onChange={e => handleChange('date', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('maintenanceType')} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <select
                    required
                    value={form.type || 'Oil change'}
                    onChange={e => handleChange('type', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  >
                    <option value="Oil change">{lang === 'ar' ? 'تغيير زيت' : 'Oil change'}</option>
                    <option value="Tire service">{lang === 'ar' ? 'خدمة الإطارات' : 'Tire service'}</option>
                    <option value="Brake service">{lang === 'ar' ? 'خدمة الفرامل' : 'Brake service'}</option>
                    <option value="General service">{lang === 'ar' ? 'صيانة عامة' : 'General service'}</option>
                    <option value="Inspection">{lang === 'ar' ? 'فحص دوري' : 'Inspection'}</option>
                    <option value="Body/paint">{lang === 'ar' ? 'سمكرة ودهان' : 'Body/paint'}</option>
                    <option value="Other">{lang === 'ar' ? 'أخرى' : 'Other'}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('cost')}
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={form.cost || ''}
                    onChange={e => handleChange('cost', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('expectedReturn')}
                  </label>
                  <input
                    type="date"
                    value={form.nextDue || ''}
                    onChange={e => handleChange('nextDue', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('provider')}
                  </label>
                  <input
                    type="text"
                    placeholder="Petromin Express"
                    value={form.provider || ''}
                    onChange={e => handleChange('provider', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('status')}
                  </label>
                  <select
                    value={form.status || 'Scheduled'}
                    onChange={e => handleChange('status', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  >
                    {['Scheduled', 'In Progress', 'Completed'].map(st => (
                      <option key={st} value={st}>
                        {translateMaintenanceStatus(st as any, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {t('description')}
                </label>
                <textarea
                  rows={2}
                  placeholder={lang === 'ar' ? 'تفاصيل الخدمة المطلوبة أو المنفذة' : 'Details of service performed'}
                  value={form.description || ''}
                  onChange={e => handleChange('description', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                />
              </div>
            </>
          )}

          {/* RELEASES FIELDS */}
          {entityKey === 'releases' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {t('vehicles')} <span className="text-[var(--danger)]">*</span>
                </label>
                <select
                  required
                  value={form.vehicleId || ''}
                  onChange={e => handleChange('vehicleId', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                >
                  <option value="">{t('selectVehicle')}…</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.plate} — {v.make} {v.model} ({translateCompany(v.company, lang)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('driver')} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={lang === 'ar' ? 'اسم السائق / الموظف' : 'Employee name'}
                    value={form.releasedTo || ''}
                    onChange={e => handleChange('releasedTo', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('project')}
                  </label>
                  <input
                    type="text"
                    placeholder={lang === 'ar' ? 'القسم أو المشروع' : 'e.g. Engineering'}
                    value={form.department || ''}
                    onChange={e => handleChange('department', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('releasedDate')} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={form.releaseDate || ''}
                    onChange={e => handleChange('releaseDate', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('expectedReturn')}
                  </label>
                  <input
                    type="date"
                    value={form.expectedReturn || ''}
                    onChange={e => handleChange('expectedReturn', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('actualReturn')}
                  </label>
                  <input
                    type="date"
                    value={form.actualReturn || ''}
                    onChange={e => handleChange('actualReturn', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('status')}
                  </label>
                  <select
                    value={form.status || 'Out'}
                    onChange={e => handleChange('status', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  >
                    {['Out', 'Returned'].map(st => (
                      <option key={st} value={st}>
                        {translateReleaseStatus(st as any, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* RETURNS FIELDS */}
          {entityKey === 'returns' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {t('vehicles')} <span className="text-[var(--danger)]">*</span>
                </label>
                <select
                  required
                  value={form.vehicleId || ''}
                  onChange={e => handleChange('vehicleId', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                >
                  <option value="">{t('selectVehicle')}…</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.plate} — {v.make} {v.model} ({translateCompany(v.company, lang)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('returnedBy')} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={lang === 'ar' ? 'اسم السائق المُرجع' : 'Driver / employee name'}
                    value={form.returnedBy || ''}
                    onChange={e => handleChange('returnedBy', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('project')}
                  </label>
                  <input
                    type="text"
                    placeholder={lang === 'ar' ? 'القسم أو المشروع' : 'e.g. Operations'}
                    value={form.department || ''}
                    onChange={e => handleChange('department', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('returnDate')} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={form.returnDate || ''}
                    onChange={e => handleChange('returnDate', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('odometerReading')}
                  </label>
                  <input
                    type="number"
                    placeholder="25000"
                    value={form.odometerReading || ''}
                    onChange={e => handleChange('odometerReading', e.target.value ? Number(e.target.value) : '')}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('fuelLevel')}
                  </label>
                  <select
                    value={form.fuelLevel || 'Full'}
                    onChange={e => handleChange('fuelLevel', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  >
                    {['Full', '3/4', '1/2', '1/4', 'Empty'].map(fl => (
                      <option key={fl} value={fl}>
                        {translateFuelLevel(fl as any, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('condition')}
                  </label>
                  <select
                    value={form.condition || 'Good'}
                    onChange={e => handleChange('condition', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  >
                    {['Excellent', 'Good', 'Needs Service', 'Damaged'].map(cond => (
                      <option key={cond} value={cond}>
                        {translateReturnCondition(cond as any, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {t('receivedBy')}
                </label>
                <input
                  type="text"
                  placeholder={lang === 'ar' ? 'اسم المستلم / الفاحص' : 'Inspector / receiving agent'}
                  value={form.receivedBy || ''}
                  onChange={e => handleChange('receivedBy', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {t('notes')}
                </label>
                <textarea
                  rows={2}
                  placeholder={lang === 'ar' ? 'ملاحظات الفحص، الأضرار، أو أجزاء مفقودة' : 'Inspection remarks, scratches, or missing accessories'}
                  value={form.notes || ''}
                  onChange={e => handleChange('notes', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                />
              </div>
            </>
          )}

          {/* ACCIDENTS FIELDS */}
          {entityKey === 'accidents' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {t('vehicles')} <span className="text-[var(--danger)]">*</span>
                </label>
                <select
                  required
                  value={form.vehicleId || ''}
                  onChange={e => handleChange('vehicleId', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                >
                  <option value="">{t('selectVehicle')}…</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.plate} — {v.make} {v.model} ({translateCompany(v.company, lang)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('date')} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={form.date || ''}
                    onChange={e => handleChange('date', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('location')}
                  </label>
                  <input
                    type="text"
                    placeholder="Riyadh King Fahd Rd"
                    value={form.location || ''}
                    onChange={e => handleChange('location', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('severity')}
                  </label>
                  <select
                    value={form.severity || 'Minor'}
                    onChange={e => handleChange('severity', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  >
                    {['Minor', 'Moderate', 'Major'].map(sev => (
                      <option key={sev} value={sev}>
                        {translateAccidentSeverity(sev as any, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('status')}
                  </label>
                  <select
                    value={form.status || 'Reported'}
                    onChange={e => handleChange('status', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  >
                    {['Reported', 'Under Repair', 'Closed'].map(st => (
                      <option key={st} value={st}>
                        {translateAccidentStatus(st as any, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('cost')}
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={form.cost || ''}
                    onChange={e => handleChange('cost', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('claimNo')}
                  </label>
                  <input
                    type="text"
                    placeholder="CLM-2024-9912"
                    value={form.claimNo || ''}
                    onChange={e => handleChange('claimNo', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
              </div>
            </>
          )}

          {/* ODOMETER FIELDS */}
          {entityKey === 'odometer' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {t('vehicles')} <span className="text-[var(--danger)]">*</span>
                </label>
                <select
                  required
                  value={form.vehicleId || ''}
                  onChange={e => handleChange('vehicleId', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                >
                  <option value="">{t('selectVehicle')}…</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.plate} — {v.make} {v.model} ({translateCompany(v.company, lang)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('date')} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={form.date || ''}
                    onChange={e => handleChange('date', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('reading')} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="15400"
                    value={form.reading || ''}
                    onChange={e => handleChange('reading', e.target.value ? Number(e.target.value) : '')}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {t('recordedBy')}
                </label>
                <input
                  type="text"
                  placeholder={lang === 'ar' ? 'اسم الموظف / الفاحص' : 'Inspector / employee name'}
                  value={form.recordedBy || ''}
                  onChange={e => handleChange('recordedBy', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                />
              </div>
            </>
          )}

          {/* USERS / ADMIN REGISTRATION FIELDS */}
          {entityKey === 'users' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {lang === 'ar' ? 'الاسم الكامل' : 'Full Name'} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={lang === 'ar' ? 'مثل: عبد العزيز العتيبي' : 'e.g. Abdulaziz Al-Otaibi'}
                    value={form.name || ''}
                    onChange={e => handleChange('name', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="official@company.com"
                    value={form.email || ''}
                    onChange={e => handleChange('email', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {lang === 'ar' ? 'نوع الحساب / الدور' : 'User Role'} <span className="text-[var(--danger)]">*</span>
                  </label>
                  <select
                    value={form.role || 'headoffice'}
                    onChange={e => handleChange('role', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                  >
                    <option value="admin">{t('userRoleAdmin')}</option>
                    <option value="headoffice">{t('userRoleHeadOffice')}</option>
                    <option value="manager">{t('userRoleManager')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                    {t('accessCode')}
                  </label>
                  <input
                    type="text"
                    value={form.accessCode || ''}
                    onChange={e => handleChange('accessCode', e.target.value)}
                    className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)] font-mono-code font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {lang === 'ar' ? 'القسم / الإدارة التابعة' : 'Department / Entity'} <span className="text-[var(--danger)]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder={lang === 'ar' ? 'المكتب الرئيسي - وزارة / شركة' : 'Head Office Oversight / Fleet HQ'}
                  value={form.department || ''}
                  onChange={e => handleChange('department', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-dim)] mb-1">
                  {t('registeredBy')}
                </label>
                <input
                  type="text"
                  placeholder="System Admin"
                  value={form.registeredBy || 'Admin'}
                  onChange={e => handleChange('registeredBy', e.target.value)}
                  className="w-full bg-[var(--panel-2)] border border-[var(--border)] text-[var(--text)] text-xs px-3 py-2 rounded-lg focus:outline-hidden focus:border-[var(--accent)]"
                />
              </div>
            </>
          )}

          {/* Form Action Buttons */}
          <div className="flex justify-end gap-2 pt-4 border-t border-[var(--border-soft)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-transparent hover:bg-[var(--raise)] border border-[var(--border)] text-[var(--text-dim)] hover:text-[var(--text)] cursor-pointer transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--accent)] hover:brightness-110 text-[#1A1200] cursor-pointer transition-all active:scale-98 shadow-xs"
            >
              {t('save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
