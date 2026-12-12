
import Appointment from "../models/Appointment.js";

export const getMyAppointments = async (req, res) => {
  try {
    const employee = req.employee;
    const businessId = req.business._id;

    const { date, status } = req.query;

    const query = {
      business: businessId,
      employee: employee.name,
    };

    // Optional date filter
    if (date) {
      query.date = String(date);
    }

    // Optional status filter
    if (
      status &&
      [
        "Booked",
        "Checked In",
        "In Service",
        "Completed",
        "Cancelled",
        "No Show",
      ].includes(status)
    ) {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .sort({ date: 1, time: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments: appointments.map((appointment) => ({
        ...appointment,
        id: appointment._id.toString(),
      })),
    });
  } catch (error) {
    console.error("Get employee appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your appointments.",
    });
  }
};
