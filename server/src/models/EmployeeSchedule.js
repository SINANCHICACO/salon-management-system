
import mongoose from "mongoose";

const employeeScheduleSchema = new mongoose.Schema(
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

    workingDays: {
      type: [Number],
      default: [1, 2, 3, 4, 5, 6],
      validate: {
        validator: (days) =>
          days.every(
            (day) =>
              Number.isInteger(day) &&
              day >= 0 &&
              day <= 6
          ),
        message: "Working days must be between 0 and 6.",
      },
    },

    start: {
      type: String,
      required: true,
      default: "09:00",
    },

    end: {
      type: String,
      required: true,
      default: "18:00",
    },

    breakStart: {
      type: String,
      required: true,
      default: "13:00",
    },

    breakEnd: {
      type: String,
      required: true,
      default: "14:00",
    },

    unavailableDates: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// One schedule per employee in each salon.
employeeScheduleSchema.index(
  { business: 1, employee: 1 },
  { unique: true }
);

const EmployeeSchedule = mongoose.model(
  "EmployeeSchedule",
  employeeScheduleSchema
);

export default EmployeeSchedule;
