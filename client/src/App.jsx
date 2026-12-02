
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Layout
import SalonLayout from "./layouts/SalonLayout";

// Authentication
import Login from "./pages/auth/Login";

import SuperAdmin from "./modules/superadmin/SuperAdmin";

// Dashboard
import Dashboard from "./pages/salon/Dashboard";

// Daily Operations
import Appointments from "./modules/appointments/Appointments";
import Customers from "./modules/customers/Customers";
import Services from "./modules/services/Services";
import Billing from "./modules/billing/Billing";

// Employee Management
import Employees from "./modules/employees/Employees";
import EmployeeSchedule from "./modules/employees/EmployeeSchedule";
import EmployeeAttendance from "./modules/employees/EmployeeAttendance";
import EmployeePayroll from "./modules/employees/EmployeePayroll";

// Business Management
import Inventory from "./modules/inventory/Inventory";
import Purchases from "./modules/purchases/Purchases";
import Expenses from "./modules/finance/Expenses";
import FinanceDashboard from "./modules/finance/FinanceDashboard";

// Customer Growth
import Memberships from "./modules/memberships/Memberships";
import Marketing from "./modules/marketing/Marketing";
import Feedback from "./modules/feedback/Feedback";

// Analytics
import Reports from "./modules/reports/Reports";
import Branches from "./modules/branches/Branches";

// Configuration
import Settings from "./modules/settings/Settings";

// Temporary page for modules not yet developed
function ComingSoon() {
  return (
    <div className="coming-soon">
      <div className="coming-soon-icon">
        <span>✂</span>
      </div>

      <h2>Module Under Development</h2>

      <p>
        We're building this section of Salon Management System.
      </p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* AUTHENTICATION */}
        <Route path="/login" element={<Login />} />
        {/* SUPER ADMIN - Separate layout */}
  <Route
    path="/super-admin"
    element={<SuperAdmin />}
  />
        {/* SALON ADMIN */}
        <Route element={<SalonLayout />}>
          {/* OVERVIEW */}
          <Route
            path="/"
            element={<Dashboard />}
          />

          {/* DAILY OPERATIONS */}
          <Route
            path="/appointments"
            element={<Appointments />}
          />

          <Route
            path="/customers"
            element={<Customers />}
          />

          <Route
            path="/services"
            element={<Services />}
          />

          <Route
            path="/billing"
            element={<Billing />}
          />

          {/* BUSINESS MANAGEMENT */}
          <Route
            path="/employees"
            element={<Employees />}
          />

          <Route
            path="/employees/schedule"
            element={<EmployeeSchedule />}
          />

          <Route
            path="/employees/attendance"
            element={<EmployeeAttendance />}
          />

          <Route
            path="/employees/payroll"
            element={<EmployeePayroll />}
          />

          <Route
            path="/inventory"
            element={<Inventory />}
          />

          <Route
            path="/purchases"
            element={<Purchases />}
          />

          <Route
            path="/expenses"
            element={<Expenses />}
          />

          <Route
            path="/finance"
            element={<FinanceDashboard />}
          />

          {/* CUSTOMER GROWTH */}
          <Route
            path="/memberships"
            element={<Memberships />}
          />

          <Route
            path="/marketing"
            element={<Marketing />}
          />

          <Route
            path="/feedback"
            element={<Feedback />}
          />

          {/* ANALYTICS */}
          <Route
            path="/reports"
            element={<Reports />}
          />

          <Route
            path="/branches"
            element={<Branches />}
          />

          {/* CONFIGURATION */}
          <Route
            path="/settings"
            element={<Settings />}
          />

          {/* FUTURE MODULES */}
          {/* Add new module routes here */}
        </Route>

        {/* UNKNOWN URLS */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
