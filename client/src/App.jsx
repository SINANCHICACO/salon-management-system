
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import OwnerSetup from "./pages/OwnerSetup";

// Authentication
import Login from "./pages/auth/Login";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";

// Layouts
import SalonLayout from "./layouts/SalonLayout";

// Super Admin
import SuperAdmin from "./modules/superadmin/SuperAdmin";

// Salon Dashboard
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

function AppRoutes() {
  return (
    <Routes>
      {/* =====================================
          PUBLIC ROUTES
      ===================================== */}

      <Route path="/login" element={<Login />} />

      {/* =====================================
          SUPER ADMIN ROUTES
      ===================================== */}

      <Route
        element={
          <ProtectedRoute allowedRoles={["super_admin"]} />
        }
      >
        <Route
          path="/super-admin"
          element={<SuperAdmin />}
        />
        <Route path="/create-owner" element={<OwnerSetup />} />
      </Route>

      {/* =====================================
          SALON OWNER ROUTES
      ===================================== */}

      <Route
        element={
          <ProtectedRoute allowedRoles={["salon_owner"]} />
        }
      >
        <Route element={<SalonLayout />}>
          {/* Dashboard */}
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

          {/* EMPLOYEE MANAGEMENT */}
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

          {/* BUSINESS MANAGEMENT */}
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
        </Route>
      </Route>

      {/* =====================================
          UNKNOWN ROUTES
      ===================================== */}

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
