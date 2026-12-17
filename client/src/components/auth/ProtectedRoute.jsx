
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

// ==========================================
// ROLE HOME ROUTES
// ==========================================

const getRoleHome = (role) => {
  switch (role) {
    case "super_admin":
      return "/super-admin";

    case "salon_owner":
      return "/dashboard";

    case "employee":
      return "/employee";

    default:
      return "/login";
  }
};

// ==========================================
// PROTECTED ROUTE
// ==========================================

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Wait until session restoration finishes.
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          color: "#641b2b",
          fontFamily: "Arial, sans-serif",
        }}
        role="status"
        aria-live="polite"
      >
        Checking authentication...
      </div>
    );
  }

  // Redirect unauthenticated users.
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Validate the authenticated user.
  const validRoles = [
    "super_admin",
    "salon_owner",
    "employee",
  ];

  if (
    !(user.id || user._id) ||
    !validRoles.includes(user.role)
  ) {
    return <Navigate to="/login" replace />;
  }

  // Prevent access to routes belonging to another role.
  if (
    allowedRoles?.length &&
    !allowedRoles.includes(user.role)
  ) {
    return (
      <Navigate
        to={getRoleHome(user.role)}
        replace
      />
    );
  }

  return <Outlet />;
}

export { getRoleHome };
