
import { useEffect, useMemo, useState } from "react";
import {
  Puzzle,
  Store,
  Search,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Save,
  RotateCcw,
  LayoutDashboard,
  CalendarDays,
  Users,
  Scissors,
  Receipt,
  UserRound,
  ClipboardCheck,
  Wallet,
  Package,
  Truck,
  ChartNoAxesCombined,
  Crown,
  Megaphone,
  MessageSquareText,
  GitBranch,
} from "lucide-react";
import "./Modules.css";

const moduleIcons = {
  Dashboard: LayoutDashboard,
  Appointments: CalendarDays,
  Customers: Users,
  Services: Scissors,
  "POS & Billing": Receipt,
  Employees: UserRound,
  "Attendance & Leave": ClipboardCheck,
  "Salary & Commission": Wallet,
  Inventory: Package,
  "Suppliers & Purchases": Truck,
  Expenses: Wallet,
  Finance: ChartNoAxesCombined,
  "Memberships & Packages": Crown,
  "Marketing & Offers": Megaphone,
  "Feedback & Reviews": MessageSquareText,
  "Reports & Analytics": ChartNoAxesCombined,
  "Branch Management": GitBranch,
};

export default function Modules({
  data,
  moduleNames,
  saveModules,
}) {
  const salons = data?.salons || [];
  const savedModules = data?.modules || {};

  const [selectedSalon, setSelectedSalon] = useState(
    salons[0]?.id || ""
  );
  const [search, setSearch] = useState("");
  const [draftModules, setDraftModules] = useState([]);

  const activeSalon = salons.find(
    (salon) => salon.id === selectedSalon
  );

  const currentModules = useMemo(() => {
    if (!selectedSalon) return [];

    // If a salon has no saved permissions yet, all modules are enabled.
    return savedModules[selectedSalon] ?? moduleNames;
  }, [selectedSalon, savedModules, moduleNames]);

  useEffect(() => {
    setDraftModules([...currentModules]);
  }, [selectedSalon, currentModules]);

  const enabledCount = draftModules.length;
  const disabledCount = moduleNames.length - enabledCount;

  const filteredModules = moduleNames.filter((name) =>
    name.toLowerCase().includes(search.toLowerCase())
  );

  const isDirty =
    JSON.stringify([...draftModules].sort()) !==
    JSON.stringify([...currentModules].sort());

  const toggleModule = (moduleName) => {
    setDraftModules((previous) =>
      previous.includes(moduleName)
        ? previous.filter((name) => name !== moduleName)
        : [...previous, moduleName]
    );
  };

  const enableAll = () => {
    setDraftModules([...moduleNames]);
  };

  const disableAll = () => {
    setDraftModules([]);
  };

  const resetChanges = () => {
    setDraftModules([...currentModules]);
  };

  const handleSave = () => {
    if (!selectedSalon) return;

    saveModules(selectedSalon, draftModules);
  };

  return (
    <div className="modules-page">
      {/* Page heading */}
      <div className="modules-page-heading">
        <div>
          <span className="modules-eyebrow">
            ACCESS CONTROL
          </span>
          <h2>Module Permissions</h2>
          <p>
            Control which features are available to each registered salon.
          </p>
        </div>
      </div>

      {/* Salon selection */}
      <section className="modules-salon-panel">
        <div className="modules-salon-heading">
          <div>
            <h3>Select Salon</h3>
            <p>Choose a salon to manage its module access.</p>
          </div>
          <Store size={21} />
        </div>

        {salons.length === 0 ? (
          <div className="modules-empty">
            <Store size={32} />
            <strong>No salons registered</strong>
            <span>
              Register a salon before configuring its permissions.
            </span>
          </div>
        ) : (
          <div className="modules-salon-list">
            {salons.map((salon) => {
              const enabled =
                savedModules[salon.id] ?? moduleNames;

              const isSelected = selectedSalon === salon.id;

              return (
                <button
                  type="button"
                  key={salon.id}
                  className={`modules-salon-option ${
                    isSelected ? "selected" : ""
                  }`}
                  onClick={() => setSelectedSalon(salon.id)}
                >
                  <div className="modules-salon-avatar">
                    <Store size={19} />
                  </div>

                  <div className="modules-salon-info">
                    <strong>{salon.name}</strong>
                    <span>{salon.city || "Location not added"}</span>
                  </div>

                  <div className="modules-salon-count">
                    <strong>
                      {enabled.length}/{moduleNames.length}
                    </strong>
                    <span>Modules</span>
                  </div>

                  {isSelected && (
                    <CheckCircle2
                      className="modules-selected-icon"
                      size={18}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {activeSalon && (
        <>
          {/* Selected salon information */}
          <div className="modules-selected-header">
            <div>
              <span className="modules-eyebrow">
                CURRENTLY CONFIGURING
              </span>
              <h3>{activeSalon.name}</h3>
              <p>
                {activeSalon.id} · {activeSalon.plan || "No plan assigned"}
              </p>
            </div>

            <span
              className={`modules-salon-status ${String(
                activeSalon.status || ""
              ).toLowerCase()}`}
            >
              {activeSalon.status}
            </span>
          </div>

          {/* Summary */}
          <div className="modules-summary-grid">
            <div className="modules-summary-card">
              <div className="modules-summary-icon">
                <Puzzle size={20} />
              </div>
              <div>
                <span>Total Modules</span>
                <strong>{moduleNames.length}</strong>
              </div>
            </div>

            <div className="modules-summary-card">
              <div className="modules-summary-icon success">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <span>Enabled Modules</span>
                <strong>{enabledCount}</strong>
              </div>
            </div>

            <div className="modules-summary-card">
              <div className="modules-summary-icon danger">
                <XCircle size={20} />
              </div>
              <div>
                <span>Disabled Modules</span>
                <strong>{disabledCount}</strong>
              </div>
            </div>
          </div>

          {/* Module configuration */}
          <section className="modules-panel">
            <div className="modules-panel-heading">
              <div>
                <h3>Available Modules</h3>
                <p>
                  Turn individual modules on or off for this salon.
                </p>
              </div>

              <span className="modules-count-badge">
                {enabledCount} of {moduleNames.length} enabled
              </span>
            </div>

            <div className="modules-toolbar">
              <div className="modules-search">
                <Search size={17} />
                <input
                  type="text"
                  placeholder="Search modules..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <div className="modules-bulk-actions">
                <button
                  type="button"
                  onClick={enableAll}
                >
                  <CheckCircle2 size={15} />
                  Enable all
                </button>

                <button
                  type="button"
                  onClick={disableAll}
                >
                  <XCircle size={15} />
                  Disable all
                </button>
              </div>
            </div>

            <div className="modules-grid">
              {filteredModules.map((moduleName) => {
                const Icon = moduleIcons[moduleName] || Puzzle;
                const enabled = draftModules.includes(moduleName);

                return (
                  <button
                    type="button"
                    key={moduleName}
                    className={`modules-item ${
                      enabled ? "enabled" : "disabled"
                    }`}
                    onClick={() => toggleModule(moduleName)}
                    aria-pressed={enabled}
                  >
                    <div className="modules-item-icon">
                      <Icon size={20} />
                    </div>

                    <div className="modules-item-info">
                      <strong>{moduleName}</strong>
                      <span>
                        {enabled ? "Access enabled" : "Access disabled"}
                      </span>
                    </div>

                    <div className="modules-toggle">
                      {enabled ? (
                        <ToggleRight size={29} />
                      ) : (
                        <ToggleLeft size={29} />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {filteredModules.length === 0 && (
              <div className="modules-no-results">
                No modules match your search.
              </div>
            )}

            <div className="modules-save-footer">
              <div className="modules-save-message">
                <ShieldCheck size={18} />
                {isDirty
                  ? "You have unsaved permission changes."
                  : "All changes are saved."}
              </div>

              <div className="modules-save-actions">
                <button
                  type="button"
                  className="modules-reset-btn"
                  onClick={resetChanges}
                  disabled={!isDirty}
                >
                  <RotateCcw size={16} />
                  Reset
                </button>

                <button
                  type="button"
                  className="modules-save-btn"
                  onClick={handleSave}
                  disabled={!isDirty}
                >
                  <Save size={16} />
                  Save Permissions
                </button>
              </div>
            </div>
          </section>

          <div className="modules-info-note">
            <ShieldCheck size={18} />
            <p>
              <strong>Demo access control:</strong> These settings are
              saved in browser localStorage. They only control the
              permissions shown in this Super Admin interface. Actual
              access restrictions must be enforced by the backend later.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
