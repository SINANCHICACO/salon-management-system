
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// =====================================
// PUBLIC WEBSITE
// =====================================

import Home from "./public/pages/Home";
import SalonWebsite from "./public/pages/SalonWebsite";
import Contact from "./public/pages/Contact";
import About from "./public/pages/About";
import Features from "./public/pages/Features";

// =====================================
// SETUP
// =====================================

import OwnerSetup from "./pages/OwnerSetup";
import BusinessRegistration from "./pages/BusinessRegistration";

// =====================================
// AUTHENTICATION
// =====================================

import Login from "./pages/auth/Login";
import ChangePassword from "./pages/auth/ChangePassword";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";

// =====================================
// SCROLL TO TOP
// =====================================

import ScrollToTop from "./components/ScrollToTop";

// =====================================
// LAYOUTS
// =====================================
import OverallDashboard from "./pages/salon/OverallDashboard";
import SalonLayout from "./layouts/SalonLayout";
import EmployeeLayout from "./layouts/EmployeeLayout";
import RevenueExpenses from "./pages/salon/RevenueExpenses";
import ProfitLoss from "./pages/salon/ProfitLoss";

// =====================================
// SUPER ADMIN
// =====================================

import SuperAdmin from "./modules/superadmin/SuperAdmin";

// =====================================
// SALON OWNER DASHBOARD
// =====================================

import Dashboard from "./pages/salon/Dashboard";

// Daily Operations
import Appointments from "./modules/appointments/Appointments";
import Customers from "./modules/customers/Customers";
import Services from "./modules/services/Services";
import Billing from "./modules/billing/Billing";

// Employee Management - Owner Side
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

// Support
import Support from "./modules/support/Support";

// Configuration
import Settings from "./modules/settings/Settings";

import BusinessPerformance from "./pages/salon/BusinessPerformance";
import CustomersEmployees from "./pages/salon/CustomersEmployees";
import AppointmentsOverview from "./pages/salon/AppointmentsOverview";

// =====================================
// EMPLOYEE PORTAL
// =====================================

import EmployeeDashboard from "./modules/employee/EmployeeDashboard";
import EmployeeProfile from "./modules/employee/EmployeeProfile";
import InventoryPurchases from "./pages/salon/InventoryPurchases";
function AppRoutes() {
  return (
    <>
      <ScrollToTop />

      <Routes>

        {/* =====================================
            PUBLIC WEBSITE
        ===================================== */}

        <Route path="/" element={<Home />} />

        <Route
          path="/salon/:slug"
          element={<SalonWebsite />}
        />

        <Route
          path="/contact"
          element={<Contact />}
        />

        <Route
          path="/features"
          element={<Features />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        {/* =====================================
            PUBLIC AUTHENTICATION ROUTES
        ===================================== */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/create-owner"
          element={<OwnerSetup />}
        />

        {/* =====================================
            FIRST LOGIN / CHANGE PASSWORD
        ===================================== */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={[
                "super_admin",
                "salon_owner",
                "employee",
              ]}
            />
          }
        >
          <Route
            path="/change-password"
            element={<ChangePassword />}
          />
        </Route>

        {/* =====================================
            SUPER ADMIN ROUTES
        ===================================== */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["super_admin"]}
            />
          }
        >
          <Route
            path="/super-admin"
            element={<SuperAdmin />}
          />
        </Route>

        {/* =====================================
            SALON OWNER ROUTES
            EXISTING ROUTES PRESERVED
        ===================================== */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["salon_owner"]}
            />
          }
        >
          <Route element={<SalonLayout />}>

          <Route
  path="/overall-dashboard"
  element={<OverallDashboard />}
/>

<Route
  path="/overall-dashboard/performance"
  element={<BusinessPerformance />}
/>

<Route
  path="/overall-dashboard/finance"
  element={<RevenueExpenses />}
/>

<Route
  path="/overall-dashboard/profit-loss"
  element={<ProfitLoss />}
/>

<Route
  path="/overall-dashboard/people"
  element={<CustomersEmployees />}
/>

<Route
  path="/overall-dashboard/appointments"
  element={<AppointmentsOverview />}
/>
<Route
  path="/overall-dashboard/inventory"
  element={<InventoryPurchases />}
/>

            {/* DASHBOARD */}

            <Route
              path="/dashboard"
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
              path="/register-business"
              element={<BusinessRegistration />}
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

            {/* SUPPORT */}

            <Route
              path="/support"
              element={<Support />}
            />

            {/* CONFIGURATION */}

            <Route
              path="/settings"
              element={<Settings />}
            />

          </Route>
        </Route>

        {/* =====================================
            EMPLOYEE PORTAL ROUTES
        ===================================== */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["employee"]}
            />
          }
        >
          <Route element={<EmployeeLayout />}>

            {/* EMPLOYEE DASHBOARD */}

            <Route
              path="/employee"
              element={<EmployeeDashboard />}
            />

            {/* EMPLOYEE APPOINTMENTS
                REUSES EXISTING APPOINTMENTS PAGE */}

            <Route
              path="/employee/appointments"
              element={<Appointments mode="employee" />}
            />

            {/* EMPLOYEE CUSTOMERS
                REUSES EXISTING OWNER CUSTOMERS PAGE */}

            <Route
              path="/employee/customers"
              element={<Customers mode="employee" />}
            />

            {/* EMPLOYEE SERVICES
                REUSES EXISTING OWNER SERVICES PAGE */}

            <Route
              path="/employee/services"
              element={<Services mode="employee" />}
            />

            {/* EMPLOYEE POS & BILLING
                REUSES COMPLETE OWNER BILLING PAGE */}

            <Route
              path="/employee/billing"
              element={<Billing mode="employee" />}
            />

            <Route
              path="/employee/profile"
              element={<EmployeeProfile />}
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
    </>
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
