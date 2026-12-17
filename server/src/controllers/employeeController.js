
import mongoose from "mongoose";
import Employee from "../models/Employee.js";
import User from "../models/User.js";

import {
  VALID_EMPLOYEE_PERMISSIONS,
} from "../config/employeePermissions.js";

const validEmploymentTypes = ["Full Time", "Part Time", "Contract"];
const validSalaryTypes = ["monthly", "percentage"];

const formatEmployee = (employee) => ({
  id: employee._id,
  _id: employee._id,
  name: employee.name,
  phone: employee.phone,
  email: employee.email,
  role: employee.role,
  department: employee.department,
  branch: employee.branch,
  joiningDate: employee.joiningDate
    ? employee.joiningDate.toISOString().split("T")[0]
    : "",
  salaryType: employee.salaryType || "monthly",
  salary: employee.salary || 0,
  fixedSalary:
    employee.fixedSalary ?? employee.salary ?? 0,
  commissionPercentage: employee.commissionPercentage || 0,
  employmentType: employee.employmentType,
  status: employee.status,
  loginEnabled: Boolean(employee.loginEnabled && employee.user),
  hasLogin: Boolean(employee.user),
  permissions: employee.permissions || [],
  createdAt: employee.createdAt,
  updatedAt: employee.updatedAt,
});

const validateEmployeePermissions = (permissions) => {
  if (!Array.isArray(permissions)) return false;

  return permissions.every(
    (permission) =>
      typeof permission === "string" &&
      VALID_EMPLOYEE_PERMISSIONS.includes(permission)
  );
};

const validateSalary = ({
  salaryType,
  fixedSalary,
  commissionPercentage,
}) => {
  if (!validSalaryTypes.includes(salaryType)) {
    return "Invalid salary type.";
  }

  if (salaryType === "monthly") {
    if (
      fixedSalary === undefined ||
      fixedSalary === null ||
      fixedSalary === "" ||
      !Number.isFinite(Number(fixedSalary)) ||
      Number(fixedSalary) <= 0
    ) {
      return "Please enter a valid fixed monthly salary.";
    }
  }

  if (salaryType === "percentage") {
    const percentage = Number(commissionPercentage);

    if (
      commissionPercentage === undefined ||
      commissionPercentage === null ||
      commissionPercentage === "" ||
      !Number.isFinite(percentage) ||
      percentage <= 0 ||
      percentage > 100
    ) {
      return "Commission percentage must be between 1 and 100.";
    }
  }

  return null;
};

const getSalaryFields = ({
  salaryType,
  fixedSalary,
  commissionPercentage,
}) => ({
  salaryType,
  fixedSalary:
    salaryType === "monthly" ? Number(fixedSalary) : 0,
  commissionPercentage:
    salaryType === "percentage"
      ? Number(commissionPercentage)
      : 0,
  // Keep the old salary field synchronized for existing modules.
  salary:
    salaryType === "monthly" ? Number(fixedSalary) : 0,
});

// =====================================
// GET ALL EMPLOYEES
// =====================================

export const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find({
      business: req.business._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      employees: employees.map(formatEmployee),
    });
  } catch (error) {
    console.error("Get employees error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch employees.",
    });
  }
};

// =====================================
// CREATE EMPLOYEE
// =====================================

export const createEmployee = async (req, res) => {
  let employee = null;
  let user = null;

  try {
    const {
      name,
      phone,
      email,
      role,
      department,
      branch,
      joiningDate,
      salaryType = "monthly",
      fixedSalary,
      commissionPercentage,
      employmentType,
      enableLogin = false,
      permissions = [],
      password,
    } = req.body;

    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanPhone = typeof phone === "string" ? phone.trim() : "";
    const cleanEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanRole = typeof role === "string" ? role.trim() : "";

    if (!cleanName || !cleanPhone || !cleanRole) {
      return res.status(400).json({
        success: false,
        message: "Name, phone number and role are required.",
      });
    }

    if (!/^\d{10}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain exactly 10 digits.",
      });
    }

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const salaryError = validateSalary({
      salaryType,
      fixedSalary,
      commissionPercentage,
    });

    if (salaryError) {
      return res.status(400).json({
        success: false,
        message: salaryError,
      });
    }

    if (!validEmploymentTypes.includes(employmentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employment type.",
      });
    }

    if (!validateEmployeePermissions(permissions)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee permissions.",
      });
    }

    if (typeof enableLogin !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Invalid login setting.",
      });
    }

    if (enableLogin) {
      if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must contain at least 8 characters.",
        });
      }

      const existingUser = await User.findOne({
        email: cleanEmail,
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "An account with this email already exists.",
        });
      }
    }

    let parsedJoiningDate = null;

    if (joiningDate) {
      parsedJoiningDate = new Date(joiningDate);

      if (Number.isNaN(parsedJoiningDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid joining date.",
        });
      }
    }

    const salaryFields = getSalaryFields({
      salaryType,
      fixedSalary,
      commissionPercentage,
    });

    employee = await Employee.create({
      business: req.business._id,
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      role: cleanRole,
      department: department?.trim() || "Other",
      branch: branch?.trim() || "Main Branch",
      joiningDate: parsedJoiningDate,
      ...salaryFields,
      employmentType,
      status: "Active",
      permissions: [
        ...new Set(["dashboard.view", ...permissions]),
      ],
      loginEnabled: false,
      user: null,
    });

    if (enableLogin) {
      user = await User.create({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        password,
        role: "employee",
        status: "active",
        employee: employee._id,
        mustChangePassword: true,
      });

      employee.user = user._id;
      employee.loginEnabled = true;
      await employee.save();
    }

    return res.status(201).json({
      success: true,
      message: enableLogin
        ? "Employee created and login account generated successfully."
        : "Employee created successfully.",
      employee: formatEmployee(employee),
    });
  } catch (error) {
    if (user?._id) {
      await User.findByIdAndDelete(user._id).catch(() => {});
    }

    if (employee?._id) {
      await Employee.findByIdAndDelete(employee._id).catch(() => {});
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An employee or user with these details already exists.",
      });
    }

    console.error("Create employee error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create employee.",
    });
  }
};

// =====================================
// UPDATE EMPLOYEE
// =====================================

export const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID.",
      });
    }

    const employee = await Employee.findOne({
      _id: id,
      business: req.business._id,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }

    const {
      name,
      phone,
      email,
      role,
      department,
      branch,
      joiningDate,
      salaryType,
      fixedSalary,
      commissionPercentage,
      employmentType,
      permissions,
      enableLogin,
      password,
    } = req.body;

    const updates = {};

    if (permissions !== undefined) {
      if (!validateEmployeePermissions(permissions)) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee permissions.",
        });
      }

      updates.permissions = [...new Set(permissions)];
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Employee name is required.",
        });
      }

      updates.name = name.trim();
    }

    if (phone !== undefined) {
      if (typeof phone !== "string" || !/^\d{10}$/.test(phone.trim())) {
        return res.status(400).json({
          success: false,
          message: "Phone number must contain exactly 10 digits.",
        });
      }

      updates.phone = phone.trim();
    }

    if (email !== undefined) {
      if (typeof email !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid email address.",
        });
      }

      const cleanEmail = email.trim().toLowerCase();

      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address.",
        });
      }

      updates.email = cleanEmail;
    }

    if (role !== undefined) {
      if (typeof role !== "string" || !role.trim()) {
        return res.status(400).json({
          success: false,
          message: "Employee role is required.",
        });
      }

      updates.role = role.trim();
    }

    if (department !== undefined) {
      updates.department = department?.trim() || "Other";
    }

    if (branch !== undefined) {
      updates.branch = branch?.trim() || "Main Branch";
    }

    if (joiningDate !== undefined) {
      if (!joiningDate) {
        updates.joiningDate = null;
      } else {
        const parsedDate = new Date(joiningDate);

        if (Number.isNaN(parsedDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid joining date.",
          });
        }

        updates.joiningDate = parsedDate;
      }
    }

    if (salaryType !== undefined) {
      const nextSalaryType = salaryType;

      const nextFixedSalary =
        fixedSalary !== undefined
          ? fixedSalary
          : employee.fixedSalary ?? employee.salary;

      const nextCommission =
        commissionPercentage !== undefined
          ? commissionPercentage
          : employee.commissionPercentage;

      const salaryError = validateSalary({
        salaryType: nextSalaryType,
        fixedSalary: nextFixedSalary,
        commissionPercentage: nextCommission,
      });

      if (salaryError) {
        return res.status(400).json({
          success: false,
          message: salaryError,
        });
      }

      Object.assign(
        updates,
        getSalaryFields({
          salaryType: nextSalaryType,
          fixedSalary: nextFixedSalary,
          commissionPercentage: nextCommission,
        })
      );
    } else if (
      fixedSalary !== undefined ||
      commissionPercentage !== undefined
    ) {
      const nextSalaryType = employee.salaryType || "monthly";

      const salaryError = validateSalary({
        salaryType: nextSalaryType,
        fixedSalary:
          fixedSalary !== undefined
            ? fixedSalary
            : employee.fixedSalary ?? employee.salary,
        commissionPercentage:
          commissionPercentage !== undefined
            ? commissionPercentage
            : employee.commissionPercentage,
      });

      if (salaryError) {
        return res.status(400).json({
          success: false,
          message: salaryError,
        });
      }

      Object.assign(
        updates,
        getSalaryFields({
          salaryType: nextSalaryType,
          fixedSalary:
            fixedSalary !== undefined
              ? fixedSalary
              : employee.fixedSalary ?? employee.salary,
          commissionPercentage:
            commissionPercentage !== undefined
              ? commissionPercentage
              : employee.commissionPercentage,
        })
      );
    }

    if (employmentType !== undefined) {
      if (!validEmploymentTypes.includes(employmentType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid employment type.",
        });
      }

      updates.employmentType = employmentType;
    }

    if (enableLogin !== undefined && typeof enableLogin !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Invalid login setting.",
      });
    }

    const nextEmail = updates.email ?? employee.email;

    if (enableLogin === true || employee.loginEnabled) {
      if (!nextEmail) {
        return res.status(400).json({
          success: false,
          message: "An email address is required for employee login.",
        });
      }

      const duplicateUser = await User.findOne({
        email: nextEmail,
        ...(employee.user ? { _id: { $ne: employee.user } } : {}),
      });

      if (duplicateUser) {
        return res.status(409).json({
          success: false,
          message: "Another account already uses this email address.",
        });
      }
    }

    let linkedUser = employee.user
      ? await User.findById(employee.user).select("+password")
      : null;

    if (employee.user && !linkedUser) {
      return res.status(409).json({
        success: false,
        message: "The employee login account could not be found.",
      });
    }

    const shouldEnableLogin =
      enableLogin !== undefined ? enableLogin : employee.loginEnabled;

    // Create a login account when login is enabled for the first time.
    if (shouldEnableLogin && !linkedUser) {
      if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "A password with at least 8 characters is required.",
        });
      }

      linkedUser = await User.create({
        name: updates.name ?? employee.name,
        email: nextEmail,
        phone: updates.phone ?? employee.phone,
        password,
        role: "employee",
        status: "active",
        employee: employee._id,
        mustChangePassword: true,
      });

      updates.user = linkedUser._id;
    }

    // Update the linked employee login account.
    if (linkedUser) {
      linkedUser.name = updates.name ?? employee.name;
      linkedUser.phone = updates.phone ?? employee.phone;
      linkedUser.email = nextEmail;

      let invalidateSessions = false;

      // Password reset invalidates all existing employee sessions.
      if (password) {
        if (typeof password !== "string" || password.length < 8) {
          return res.status(400).json({
            success: false,
            message: "Password must contain at least 8 characters.",
          });
        }

        linkedUser.password = password;
        linkedUser.mustChangePassword = true;
        invalidateSessions = true;
      }

      if (shouldEnableLogin) {
        linkedUser.status = "active";
      } else {
        if (linkedUser.status === "active") {
          invalidateSessions = true;
        }

        linkedUser.status = "inactive";
      }

      if (invalidateSessions) {
        linkedUser.tokenVersion =
          (linkedUser.tokenVersion ?? 0) + 1;
      }

      await linkedUser.save();
    }

    updates.loginEnabled = Boolean(shouldEnableLogin);

    Object.assign(employee, updates);
    await employee.save();

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully.",
      employee: formatEmployee(employee),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An employee or user with these details already exists.",
      });
    }

    console.error("Update employee error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update employee.",
    });
  }
};

// =====================================
// UPDATE EMPLOYEE STATUS
// =====================================

export const updateEmployeeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID.",
      });
    }

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee status.",
      });
    }

    const employee = await Employee.findOne({
      _id: id,
      business: req.business._id,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }

    employee.status = status;

    if (employee.user) {
      const linkedUser = await User.findById(employee.user);

      if (linkedUser) {
        const wasActive = linkedUser.status === "active";

        linkedUser.status =
          status === "Inactive" ? "inactive" : "active";

        // Invalidate every existing session when the employee is deactivated.
        if (status === "Inactive" && wasActive) {
          linkedUser.tokenVersion =
            (linkedUser.tokenVersion ?? 0) + 1;
        }

        await linkedUser.save();
      }
    }

    await employee.save();

    return res.status(200).json({
      success: true,
      message: `Employee ${status.toLowerCase()} successfully.`,
      employee: formatEmployee(employee),
    });
  } catch (error) {
    console.error("Update employee status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update employee status.",
    });
  }
};

// =====================================
// GET LOGGED-IN EMPLOYEE PROFILE
// =====================================

export const getMyEmployeeProfile = async (req, res) => {
  try {
    const employee = await Employee.findOne({
      _id: req.employee._id,
      business: req.business._id,
    }).select(
      "name phone email role department branch joiningDate salaryType fixedSalary commissionPercentage salary employmentType status loginEnabled permissions createdAt updatedAt"
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      employee,
    });
  } catch (error) {
    console.error("Get employee profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load employee profile.",
    });
  }
};
