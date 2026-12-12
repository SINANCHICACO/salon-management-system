
import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    loginEnabled: {
      type: Boolean,
      default: false,
    },

    permissions: {
      type: [String],
      default: [],
    },

    name: {
      type: String,
      required: [true, "Employee name is required"],
      trim: true,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    role: {
      type: String,
      required: [true, "Employee role is required"],
      trim: true,
    },

    department: {
      type: String,
      trim: true,
      default: "Other",
    },

    branch: {
      type: String,
      trim: true,
      default: "Main Branch",
    },

    joiningDate: {
      type: Date,
      default: null,
    },

    salaryType: {
      type: String,
      enum: ["monthly", "percentage"],
      default: "monthly",
      required: true,
    },

    // Fixed monthly salary. Used only for monthly salary type.
    fixedSalary: {
      type: Number,
      min: [0, "Fixed salary cannot be negative"],
      default: 0,
    },

    // Commission percentage on the employee's eligible service revenue.
    commissionPercentage: {
      type: Number,
      min: [0, "Commission cannot be negative"],
      max: [100, "Commission cannot exceed 100%"],
      default: 0,
    },

    // Kept for compatibility with existing code that reads employee.salary.
    salary: {
      type: Number,
      required: [true, "Employee salary is required"],
      min: [0, "Salary cannot be negative"],
      default: 0,
    },

    employmentType: {
      type: String,
      enum: ["Full Time", "Part Time", "Contract"],
      default: "Full Time",
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate phone numbers within the same salon.
employeeSchema.index(
  { business: 1, phone: 1 },
  { unique: true }
);

// Prevent one User account from being linked to multiple employees.
employeeSchema.index(
  { user: 1 },
  {
    unique: true,
    partialFilterExpression: {
      user: { $type: "objectId" },
    },
  }
);

const Employee = mongoose.model("Employee", employeeSchema);

export default Employee;
