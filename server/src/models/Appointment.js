
import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    // Business this appointment belongs to
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    // Optional customer reference for future integration
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },

    customer: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    // Keep existing string fields for reception compatibility
    service: {
      type: String,
      required: true,
      trim: true,
    },

    employee: {
      type: String,
      required: true,
      trim: true,
    },

    // New optional database references
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      default: null,
    },

    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      default: null,
    },

    date: {
      type: String,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: [
        "Booked",
        "Checked In",
        "In Service",
        "Completed",
        "Cancelled",
        "No Show",
      ],
      default: "Booked",
    },

    bookingType: {
      type: String,
      enum: ["Appointment", "Walk-in"],
      default: "Appointment",
    },

    // Identifies bookings submitted through the public website
    source: {
      type: String,
      enum: ["Reception", "Online"],
      default: "Reception",
    },
  },
  {
    timestamps: true,
  }
);

// Efficient filtering by business, date and employee
appointmentSchema.index({
  business: 1,
  date: 1,
  employee: 1,
});

// Efficient lookup using employee database ID
appointmentSchema.index({
  business: 1,
  date: 1,
  employeeId: 1,
});

const Appointment = mongoose.model(
  "Appointment",
  appointmentSchema
);

export default Appointment;
