
import mongoose from "mongoose";

const employeeAttendanceSchema = new mongoose.Schema(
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

    date: {
      type: String,
      required: true,
    },

    checkIn: {
      type: String,
      default: "",
    },

    checkOut: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["Present", "Late", "Absent", "Not Marked"],
      default: "Not Marked",
    },
  },
  {
    timestamps: true,
  }
);

// One attendance record per employee per day per salon.
employeeAttendanceSchema.index(
  {
    business: 1,
    employee: 1,
    date: 1,
  },
  {
    unique: true,
  }
);

const EmployeeAttendance = mongoose.model(
  "EmployeeAttendance",
  employeeAttendanceSchema
);

export default EmployeeAttendance;
