
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import SalonLayout from "./layouts/SalonLayout";
import Dashboard from "./pages/salon/Dashboard";

function ComingSoon() {
  return (
    <div className="coming-soon">
      <div className="coming-soon-icon">
        <ScissorsIcon />
      </div>

      <h2>Module Under Development</h2>

      <p>
        We're building this section of Salon Management System.
      </p>
    </div>
  );
}

function ScissorsIcon() {
  return <span>✂</span>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SalonLayout />}>
          <Route path="/" element={<Dashboard />} />

          <Route path="/appointments" element={<ComingSoon />} />
          <Route path="/customers" element={<ComingSoon />} />
          <Route path="/services" element={<ComingSoon />} />
          <Route path="/billing" element={<ComingSoon />} />

          <Route path="/employees" element={<ComingSoon />} />
          <Route path="/attendance" element={<ComingSoon />} />
          <Route path="/payroll" element={<ComingSoon />} />
          <Route path="/inventory" element={<ComingSoon />} />
          <Route path="/purchases" element={<ComingSoon />} />
          <Route path="/expenses" element={<ComingSoon />} />
          <Route path="/finance" element={<ComingSoon />} />

          <Route path="/memberships" element={<ComingSoon />} />
          <Route path="/marketing" element={<ComingSoon />} />
          <Route path="/feedback" element={<ComingSoon />} />

          <Route path="/reports" element={<ComingSoon />} />
          <Route path="/branches" element={<ComingSoon />} />
          <Route path="/settings" element={<ComingSoon />} />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
