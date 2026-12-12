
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

const Appointment = mongoose.model(
  "Appointment",
  appointmentSchema
);

export default Appointment;
