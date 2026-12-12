
import mongoose from "mongoose";
import Employee from "../models/Employee.js";
import EmployeePayroll from "../models/EmployeePayroll.js";

// Format payroll response with calculated salary values
const formatPayroll = (payroll) => {
  const commission =
    (payroll.serviceRevenue * payroll.commissionRate) / 100;

  const grossSalary =
    payroll.basicSalary + commission + payroll.bonus;

  const netSalary = Math.max(
    0,
    grossSalary - payroll.deductions
  );

  return {
    _id: payroll._id,
    employeeId: payroll.employee?._id || payroll.employee,
    employee: payroll.employee?.name || "",
    role: payroll.employee?.role || "",
    month: payroll.month,
    basicSalary: payroll.basicSalary,
    commissionRate: payroll.commissionRate,
    serviceRevenue: payroll.serviceRevenue,
    commission,
    bonus: payroll.bonus,
    deductions: payroll.deductions,
    grossSalary,
    netSalary,
    paymentStatus: payroll.paymentStatus,
    paidAt: payroll.paidAt,
    createdAt: payroll.createdAt,
    updatedAt: payroll.updatedAt,
  };
};

// Get monthly payroll
export const getPayrolls = async (req, res) => {
  try {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const month = req.query.month || currentMonth;

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payroll month. Use YYYY-MM format.",
      });
    }

    const payrolls = await EmployeePayroll.find({
      business: req.business._id,
      month,
    })
      .populate("employee", "name role department salary")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      month,
      payrolls: payrolls.map(formatPayroll),
    });
  } catch (error) {
    console.error("Get payrolls error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payroll records",
    });
  }
};

// Create payroll record
export const createPayroll = async (req, res) => {
  try {
    const {
      employeeId,
      month,
      basicSalary,
      commissionRate = 0,
      serviceRevenue = 0,
      bonus = 0,
      deductions = 0,
    } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(employeeId) ||
      !month ||
      basicSalary === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Employee, month and basic salary are required",
      });
    }

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payroll month. Use YYYY-MM format.",
      });
    }

    const numericValues = {
      basicSalary,
      commissionRate,
      serviceRevenue,
      bonus,
      deductions,
    };

    for (const [field, value] of Object.entries(numericValues)) {
      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a valid non-negative number`,
        });
      }
    }

    if (commissionRate > 100) {
      return res.status(400).json({
        success: false,
        message: "Commission rate cannot exceed 100%",
      });
    }

    const employee = await Employee.findOne({
      _id: employeeId,
      business: req.business._id,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found in this salon",
      });
    }

    const existingPayroll = await EmployeePayroll.findOne({
      business: req.business._id,
      employee: employeeId,
      month,
    });

    if (existingPayroll) {
      return res.status(409).json({
        success: false,
        message: "Payroll already exists for this employee and month",
      });
    }

    const payroll = await EmployeePayroll.create({
      business: req.business._id,
      employee: employeeId,
      month,
      basicSalary,
      commissionRate,
      serviceRevenue,
      bonus,
      deductions,
      paymentStatus: "Pending",
    });

    await payroll.populate("employee", "name role department salary");

    return res.status(201).json({
      success: true,
      message: "Payroll created successfully",
      payroll: formatPayroll(payroll),
    });
  } catch (error) {
    console.error("Create payroll error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Payroll already exists for this employee and month",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create payroll",
    });
  }
};

// Update payroll details
export const updatePayroll = async (req, res) => {
  try {
    const { id } = req.params;

    const allowedFields = [
      "basicSalary",
      "commissionRate",
      "serviceRevenue",
      "bonus",
      "deductions",
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payroll ID",
      });
    }

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        const value = req.body[field];

        if (
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0
        ) {
          return res.status(400).json({
            success: false,
            message: `${field} must be a valid non-negative number`,
          });
        }

        updates[field] = value;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid payroll details provided",
      });
    }

    if (
      updates.commissionRate !== undefined &&
      updates.commissionRate > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Commission rate cannot exceed 100%",
      });
    }

    const payroll = await EmployeePayroll.findOne({
      _id: id,
      business: req.business._id,
    });

    if (!payroll) {
      return res.status(404).json({
        success: false,
        message: "Payroll record not found",
      });
    }

    if (payroll.paymentStatus === "Paid") {
      return res.status(400).json({
        success: false,
        message: "Paid payroll records cannot be edited",
      });
    }

    Object.assign(payroll, updates);

    await payroll.save();

    await payroll.populate("employee", "name role department salary");

    return res.status(200).json({
      success: true,
      message: "Payroll updated successfully",
      payroll: formatPayroll(payroll),
    });
  } catch (error) {
    console.error("Update payroll error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update payroll",
    });
  }
};

// Mark payroll as paid
export const markPayrollPaid = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payroll ID",
      });
    }

    const payroll = await EmployeePayroll.findOne({
      _id: id,
      business: req.business._id,
    });

    if (!payroll) {
      return res.status(404).json({
        success: false,
        message: "Payroll record not found",
      });
    }

    if (payroll.paymentStatus === "Paid") {
      return res.status(400).json({
        success: false,
        message: "Payroll has already been marked as paid",
      });
    }

    payroll.paymentStatus = "Paid";
    payroll.paidAt = new Date();

    await payroll.save();

    await payroll.populate("employee", "name role department salary");

    return res.status(200).json({
      success: true,
      message: "Payroll marked as paid successfully",
      payroll: formatPayroll(payroll),
    });
  } catch (error) {
    console.error("Mark payroll paid error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update payroll payment status",
    });
  }
};

export default {
  getPayrolls,
  createPayroll,
  updatePayroll,
  markPayrollPaid,
};
