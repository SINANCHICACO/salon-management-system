
import {
  VALID_EMPLOYEE_PERMISSIONS,
} from "../config/employeePermissions.js";

// Check employee module permissions
export const requireEmployeePermission = (permission) => {
  return (req, res, next) => {

    // Verify employee authentication
    if (req.user?.role !== "employee" || !req.employee) {
      return res.status(403).json({
        success: false,
        message: "Employee access required.",
      });
    }

    // Validate permission configuration
    if (!VALID_EMPLOYEE_PERMISSIONS.includes(permission)) {
      return res.status(500).json({
        success: false,
        message: "Invalid permission configuration.",
      });
    }

    // Every authenticated, active employee can access their dashboard.
    if (permission === "dashboard.view") {
      return next();
    }

    // Other modules require explicitly assigned permissions.
    if (!req.employee.permissions?.includes(permission)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action.",
      });
    }

    return next();
  };
};
