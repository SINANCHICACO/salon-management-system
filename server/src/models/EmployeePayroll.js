
import mongoose from "mongoose";

const employeePayrollSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },

    month: {
      type: String,
      required: true,
      match: /^\d{4}-(0[1-9]|1[0-2])$/,
    },

    basicSalary: {
      type: Number,
      required: true,
      min: 0,
    },

    commissionRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    serviceRevenue: {
      type: Number,
      default: 0,
      min: 0,
    },

    bonus: {
      type: Number,
      default: 0,
      min: 0,
    },

    deductions: {
      type: Number,
      default: 0,
      min: 0,
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid"],
      default: "Pending",
    },

    paidAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

employeePayrollSchema.index(
  {
    business: 1,
    employee: 1,
    month: 1,
  },
  {
    unique: true,
  }
);

employeePayrollSchema.virtual("commission").get(function () {
  return (
    (this.serviceRevenue * this.commissionRate) / 100
  );
});

employeePayrollSchema.virtual("grossSalary").get(function () {
  return (
    this.basicSalary +
    (this.serviceRevenue * this.commissionRate) / 100 +
    this.bonus
  );
});

employeePayrollSchema.virtual("netSalary").get(function () {
  return Math.max(
    0,
    this.grossSalary - this.deductions
  );
});

const EmployeePayroll = mongoose.model(
  "EmployeePayroll",
  employeePayrollSchema
);

export default EmployeePayroll;
