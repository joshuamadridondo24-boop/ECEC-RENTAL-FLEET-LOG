import React, { useState, useEffect } from 'react';
import { FleetData, ViewTab, UserAccount } from './types';
import { loadFleetData, saveFleetData, generateUid, INITIAL_DATA } from './utils/storage';
import { exportEntityPDF, exportFullReportPDF } from './utils/pdfExport';
import { Sidebar } from './components/Sidebar';
import { SplitFlapBoard } from './components/SplitFlapBoard';
import { OverviewView } from './components/OverviewView';
import { VehiclesView } from './components/VehiclesView';
import { MaintenanceView } from './components/MaintenanceView';
import { ReleasesView } from './components/ReleasesView';
import { ReturnedView } from './components/ReturnedView';
import { AccidentsView } from './components/AccidentsView';
import { OdometerView } from './components/OdometerView';
import { UsersView, RoleBadge } from './components/UsersView';
import { LoginModal } from './components/LoginModal';
import { EntityModal } from './components/EntityModal';
import { ImportModal } from './components/ImportModal';
import { ConfirmModal } from './components/ConfirmModal';
import { Toast } from './components/Toast';
import { Menu, Languages, Sun, Moon, LogOut, Upload, FileSpreadsheet } from 'lucide-react';
import { useThemeLanguage } from './context/ThemeLanguageContext';

export default function App() {
  const [fleetData, setFleetData] = useState<FleetData>(loadFleetData());
  const [activeView, setActiveView] = useState<ViewTab>('overview');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const stored = localStorage.getItem('fleet_is_authenticated');
    return stored !== null ? stored === 'true' : true;
  });
  const [activeUserId, setActiveUserId] = useState<string>(() => {
    return localStorage.getItem('fleet_active_user_id') || fleetData.users?.[0]?.id || 'usr-admin-01';
  });
  const { lang, toggleLang, theme, toggleTheme, t } = useThemeLanguage();

  const [companyFilters, setCompanyFilters] = useState<Record<string, string>>({
    vehicles: 'All',
    maintenance: 'All',
    releases: 'All',
    returns: 'All',
    accidents: 'All',
    odometer: 'All',
  });

  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    entityKey: ViewTab;
    editData?: any;
  } | null>(null);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [confirmModalState, setConfirmModalState] = useState<{
    isOpen: boolean;
    type: 'reset' | 'delete';
    entityKey?: ViewTab;
    id?: string;
  } | null>(null);

  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

  // Sync state changes with localStorage
  useEffect(() => {
    saveFleetData(fleetData);
  }, [fleetData]);

  useEffect(() => {
    localStorage.setItem('fleet_active_user_id', activeUserId);
  }, [activeUserId]);

  useEffect(() => {
    localStorage.setItem('fleet_is_authenticated', String(isAuthenticated));
  }, [isAuthenticated]);

  const handleLogin = (user: UserAccount) => {
    setActiveUserId(user.id);
    setIsAuthenticated(true);
    localStorage.setItem('fleet_is_authenticated', 'true');
    localStorage.setItem('fleet_active_user_id', user.id);
    showToast(t('loginSuccess'));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.setItem('fleet_is_authenticated', 'false');
    showToast(t('loggedOutSuccess'));
  };

  const showToast = (message: string, isError?: boolean) => {
    setToast({ message, isError });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const handleSetCompanyFilter = (key: string, value: string) => {
    setCompanyFilters(prev => ({ ...prev, [key]: value }));
  };

  // Quick process return from active releases
  const handleProcessReleaseReturn = (release: any) => {
    setModalState({
      isOpen: true,
      entityKey: 'returns',
      editData: {
        releaseId: release.id,
        vehicleId: release.vehicleId,
        returnedBy: release.releasedTo,
        department: release.department,
        returnDate: new Date().toISOString().slice(0, 10),
        fuelLevel: 'Full',
        condition: 'Good',
      },
    });
  };

  // Add or Edit save handler
  const handleSaveEntity = (entityKey: ViewTab, formData: any) => {
    setFleetData(prev => {
      const isEdit = !!formData.id;
      const recordId = formData.id || generateUid();
      const recordToSave = { ...formData, id: recordId };

      let updatedVehicles = [...prev.vehicles];
      let updatedMaintenance = [...prev.maintenance];
      let updatedReleases = [...prev.releases];
      let updatedReturns = [...(prev.returns || [])];
      let updatedAccidents = [...prev.accidents];
      let updatedOdometer = [...prev.odometer];
      let updatedUsers = [...(prev.users || [])];

      const saveInArray = (list: any[]) => {
        if (isEdit) {
          const idx = list.findIndex(item => item.id === recordId);
          if (idx !== -1) {
            list[idx] = recordToSave;
          } else {
            list.push(recordToSave);
          }
        } else {
          list.push(recordToSave);
        }
      };

      if (entityKey === 'vehicles') {
        saveInArray(updatedVehicles);
      } else if (entityKey === 'maintenance') {
        saveInArray(updatedMaintenance);
      } else if (entityKey === 'releases') {
        saveInArray(updatedReleases);
        // Automatically mark vehicle status as Released if release status is Out
        if (formData.status === 'Out' && formData.vehicleId) {
          updatedVehicles = updatedVehicles.map(v =>
            v.id === formData.vehicleId ? { ...v, status: 'Released' } : v
          );
        }
      } else if (entityKey === 'returns') {
        saveInArray(updatedReturns);
        const vehicleId = formData.vehicleId;
        const returnDate = formData.returnDate || new Date().toISOString().slice(0, 10);

        // 1. Mark active release as returned
        updatedReleases = updatedReleases.map(r => {
          if ((formData.releaseId && r.id === formData.releaseId) || (r.vehicleId === vehicleId && r.status === 'Out')) {
            return { ...r, status: 'Returned', actualReturn: returnDate };
          }
          return r;
        });

        // 2. Update vehicle status based on return inspection condition
        updatedVehicles = updatedVehicles.map(v => {
          if (v.id === vehicleId) {
            let nextStatus = v.status;
            if (formData.condition === 'Needs Service' || formData.condition === 'Damaged') {
              nextStatus = 'In Maintenance';
            } else {
              nextStatus = 'Active';
            }
            return { ...v, status: nextStatus };
          }
          return v;
        });

        // 3. Log odometer reading entry if provided
        if (formData.odometerReading) {
          const exists = updatedOdometer.some(o => o.vehicleId === vehicleId && o.date === returnDate && o.reading === formData.odometerReading);
          if (!exists) {
            updatedOdometer.push({
              id: generateUid(),
              vehicleId,
              date: returnDate,
              reading: Number(formData.odometerReading),
              recordedBy: formData.receivedBy || formData.returnedBy || 'Inspector',
              notes: `Recorded on vehicle return check-in (${formData.condition || 'Inspected'})`,
            });
          }
        }
      } else if (entityKey === 'accidents') {
        saveInArray(updatedAccidents);
      } else if (entityKey === 'odometer') {
        saveInArray(updatedOdometer);
      } else if (entityKey === 'users') {
        saveInArray(updatedUsers);
      }

      return {
        vehicles: updatedVehicles,
        maintenance: updatedMaintenance,
        releases: updatedReleases,
        returns: updatedReturns,
        accidents: updatedAccidents,
        odometer: updatedOdometer,
        users: updatedUsers,
      };
    });

    setModalState(null);
    showToast(formData.id ? t('toastUpdated') : entityKey === 'returns' ? t('toastReturned') : t('toastAdded'));
  };

  // Delete record handler
  const handleDeleteEntity = (entityKey: ViewTab, id: string) => {
    setConfirmModalState({
      isOpen: true,
      type: 'delete',
      entityKey,
      id,
    });
  };

  const handleConfirmDelete = () => {
    if (!confirmModalState || !confirmModalState.entityKey || !confirmModalState.id) return;
    const { entityKey, id } = confirmModalState;
    setFleetData(prev => {
      const list = (prev[entityKey as keyof FleetData] as any[]).filter(item => item.id !== id);
      return { ...prev, [entityKey]: list };
    });
    showToast(t('toastDeleted'));
  };

  // Export & Import JSON Backups
  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(fleetData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `fleet-logbook-backup-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast(t('toastExported'));
  };

  const handleImportJson = (jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.vehicles && Array.isArray(parsed.vehicles)) {
        setFleetData(parsed);
        showToast(t('toastImported'));
      } else {
        showToast(t('toastInvalidFile'), true);
      }
    } catch {
      showToast(t('toastInvalidFile'), true);
    }
  };

  const handleConfirmImport = (newFleetData: FleetData, isReplace: boolean) => {
    setFleetData(newFleetData);
    showToast(t('importSuccessMsg'));
  };

  // Reset all data handler
  const handleResetData = () => {
    setConfirmModalState({
      isOpen: true,
      type: 'reset',
    });
  };

  const handleConfirmReset = () => {
    const freshData: FleetData = JSON.parse(JSON.stringify(INITIAL_DATA));
    setFleetData(freshData);
    saveFleetData(freshData);
    showToast(t('toastResetSuccess'));
  };

  const currentUser = (fleetData.users || []).find(u => u.id === activeUserId) || fleetData.users?.[0];

  return (
    <div className="flex min-h-screen bg-[var(--bg)] text-[var(--text)] font-sans antialiased">
      {/* Sidebar */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        isOpen={isMobileNavOpen}
        setIsOpen={setIsMobileNavOpen}
        onExportFullPdf={() => {
          exportFullReportPDF(fleetData);
          showToast(t('toastPdfExported'));
        }}
        onResetData={handleResetData}
        onImportJson={handleImportJson}
        onExportJson={handleExportJson}
        onOpenImportModal={() => setIsImportModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        {/* Mobile topbar toggle */}
        <div className="flex md:hidden items-center justify-between mb-4 pb-3 border-b border-[var(--border-soft)]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-gradient-to-br from-[#E8A33D] to-[#8A652A] text-[#0D1117] font-bold font-display flex items-center justify-center text-xs">
              FL
            </div>
            <span className="font-bold font-display text-sm text-[var(--text)]">{t('appTitle')}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleLang}
              className="flex items-center gap-1 bg-[var(--panel)] border border-[var(--border)] text-[var(--text)] px-2 py-1 rounded-lg text-xs font-semibold cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{lang === 'en' ? 'عربي' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 bg-[var(--panel)] border border-[var(--border)] text-[var(--text)] rounded-lg cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-[#E8A33D]" /> : <Moon className="w-3.5 h-3.5 text-[#6366F1]" />}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              className="flex items-center gap-1.5 bg-[var(--panel)] border border-[var(--border)] text-[var(--text)] px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Header User Account & Quick Status Bar */}
        {currentUser && (
          <div className="mb-4 bg-[var(--panel)] border border-[var(--border)] rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[var(--accent)] text-[#1A1200] font-bold text-xs flex items-center justify-center font-display shadow-xs">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-[var(--text)]">{currentUser.name}</span>
                  <RoleBadge role={currentUser.role} />
                  <span className="text-[10px] bg-[var(--panel-2)] text-[var(--text-faint)] font-mono-code px-1.5 py-0.5 rounded border border-[var(--border)]">
                    {currentUser.accessCode || 'HO-5820'}
                  </span>
                </div>
                <span className="text-[11px] text-[var(--text-faint)]">{currentUser.department}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(true)}
                className="inline-flex items-center gap-1.5 bg-[var(--accent)]/15 hover:bg-[var(--accent)]/25 text-[var(--accent)] border border-[var(--accent)]/30 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
                title={t('importBackup')}
              >
                <Upload className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'ar' ? 'استيراد Excel / PDF' : 'Import Excel / PDF'}</span>
                <span className="sm:hidden">{lang === 'ar' ? 'استيراد' : 'Import'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveView('users')}
                className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>{t('users')}</span>
                <span className="text-[10px] bg-[var(--accent)]/15 px-1.5 py-0.5 rounded font-mono-code">
                  {fleetData.users?.length || 0}
                </span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 bg-[var(--danger)]/10 hover:bg-[var(--danger)]/20 text-[var(--danger)] border border-[var(--danger)]/30 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                title={t('logout')}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('logout')}</span>
              </button>
            </div>
          </div>
        )}

        {/* Top Status Split-Flap Board */}
        <SplitFlapBoard data={fleetData} />

        {/* Active Tab View */}
        {activeView === 'overview' && (
          <OverviewView
            data={fleetData}
            onExportPdf={() => {
              exportFullReportPDF(fleetData);
              showToast(t('toastPdfExported'));
            }}
          />
        )}

        {activeView === 'vehicles' && (
          <VehiclesView
            vehicles={fleetData.vehicles}
            companyFilter={companyFilters.vehicles}
            setCompanyFilter={co => handleSetCompanyFilter('vehicles', co)}
            onAdd={() => setModalState({ isOpen: true, entityKey: 'vehicles' })}
            onEdit={v => setModalState({ isOpen: true, entityKey: 'vehicles', editData: v })}
            onDelete={id => handleDeleteEntity('vehicles', id)}
            onExportPdf={() => {
              exportEntityPDF(fleetData, 'vehicles', companyFilters.vehicles);
              showToast(t('toastPdfExported'));
            }}
          />
        )}

        {activeView === 'maintenance' && (
          <MaintenanceView
            maintenance={fleetData.maintenance}
            vehicles={fleetData.vehicles}
            companyFilter={companyFilters.maintenance}
            setCompanyFilter={co => handleSetCompanyFilter('maintenance', co)}
            onAdd={() => setModalState({ isOpen: true, entityKey: 'maintenance' })}
            onEdit={m => setModalState({ isOpen: true, entityKey: 'maintenance', editData: m })}
            onDelete={id => handleDeleteEntity('maintenance', id)}
            onExportPdf={() => {
              exportEntityPDF(fleetData, 'maintenance', companyFilters.maintenance);
              showToast(t('toastPdfExported'));
            }}
          />
        )}

        {activeView === 'releases' && (
          <ReleasesView
            releases={fleetData.releases}
            vehicles={fleetData.vehicles}
            companyFilter={companyFilters.releases}
            setCompanyFilter={co => handleSetCompanyFilter('releases', co)}
            onAdd={() => setModalState({ isOpen: true, entityKey: 'releases' })}
            onEdit={r => setModalState({ isOpen: true, entityKey: 'releases', editData: r })}
            onDelete={id => handleDeleteEntity('releases', id)}
            onExportPdf={() => {
              exportEntityPDF(fleetData, 'releases', companyFilters.releases);
              showToast(t('toastPdfExported'));
            }}
            onProcessReturn={handleProcessReleaseReturn}
          />
        )}

        {activeView === 'returns' && (
          <ReturnedView
            returns={fleetData.returns || []}
            vehicles={fleetData.vehicles}
            companyFilter={companyFilters.returns}
            setCompanyFilter={co => handleSetCompanyFilter('returns', co)}
            onAdd={() => setModalState({ isOpen: true, entityKey: 'returns' })}
            onEdit={r => setModalState({ isOpen: true, entityKey: 'returns', editData: r })}
            onDelete={id => handleDeleteEntity('returns', id)}
            onExportPdf={() => {
              exportEntityPDF(fleetData, 'returns', companyFilters.returns);
              showToast(t('toastPdfExported'));
            }}
          />
        )}

        {activeView === 'accidents' && (
          <AccidentsView
            accidents={fleetData.accidents}
            vehicles={fleetData.vehicles}
            companyFilter={companyFilters.accidents}
            setCompanyFilter={co => handleSetCompanyFilter('accidents', co)}
            onAdd={() => setModalState({ isOpen: true, entityKey: 'accidents' })}
            onEdit={a => setModalState({ isOpen: true, entityKey: 'accidents', editData: a })}
            onDelete={id => handleDeleteEntity('accidents', id)}
            onExportPdf={() => {
              exportEntityPDF(fleetData, 'accidents', companyFilters.accidents);
              showToast(t('toastPdfExported'));
            }}
          />
        )}

        {activeView === 'odometer' && (
          <OdometerView
            odometer={fleetData.odometer}
            vehicles={fleetData.vehicles}
            companyFilter={companyFilters.odometer}
            setCompanyFilter={co => handleSetCompanyFilter('odometer', co)}
            onAdd={() => setModalState({ isOpen: true, entityKey: 'odometer' })}
            onEdit={o => setModalState({ isOpen: true, entityKey: 'odometer', editData: o })}
            onDelete={id => handleDeleteEntity('odometer', id)}
            onExportPdf={() => {
              exportEntityPDF(fleetData, 'odometer', companyFilters.odometer);
              showToast(t('toastPdfExported'));
            }}
          />
        )}

        {activeView === 'users' && (
          <UsersView
            users={fleetData.users || []}
            activeUserId={activeUserId}
            onSelectActiveUser={id => {
              setActiveUserId(id);
              showToast(t('toastUpdated'));
            }}
            onAddUser={() => setModalState({ isOpen: true, entityKey: 'users' })}
            onEditUser={u => setModalState({ isOpen: true, entityKey: 'users', editData: u })}
            onDeleteUser={id => handleDeleteEntity('users', id)}
            onShareHeadOffice={() => showToast(t('credentialsCopied'))}
          />
        )}
      </main>

      {/* Login Access Pass Modal */}
      {!isAuthenticated && (
        <LoginModal
          users={fleetData.users || []}
          onLogin={handleLogin}
        />
      )}

      {/* Reusable Entity Modal */}
      {modalState?.isOpen && (
        <EntityModal
          entityKey={modalState.entityKey}
          initialData={modalState.editData}
          vehicles={fleetData.vehicles}
          onClose={() => setModalState(null)}
          onSave={handleSaveEntity}
        />
      )}

      {/* Fleet Data Import Portal Modal (Excel / PDF / CSV / JSON) */}
      <ImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        currentFleetData={fleetData}
        onConfirmImport={handleConfirmImport}
        onImportJsonBackup={handleImportJson}
      />

      {/* Confirmation Dialog Modal */}
      {confirmModalState?.isOpen && (
        <ConfirmModal
          isOpen={confirmModalState.isOpen}
          type={confirmModalState.type}
          title={confirmModalState.type === 'reset' ? t('resetDataTitle') : t('deleteConfirmTitle')}
          message={confirmModalState.type === 'reset' ? t('resetDataConfirmMsg') : t('confirmDelete')}
          confirmText={confirmModalState.type === 'reset' ? t('confirmResetButton') : t('confirmDeleteButton')}
          onClose={() => setConfirmModalState(null)}
          onConfirm={() => {
            if (confirmModalState.type === 'reset') {
              handleConfirmReset();
            } else {
              handleConfirmDelete();
            }
          }}
        />
      )}

      {/* Toast Notification */}
      {toast && <Toast message={toast.message} isError={toast.isError} />}
    </div>
  );
}
