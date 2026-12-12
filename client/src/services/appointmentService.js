
import api from "./api";

// =====================================
// GET ALL APPOINTMENTS
// =====================================
export const getAppointments = async () => {
  const response = await api.get("/appointments");
  return response.data;
};

// =====================================
// CREATE APPOINTMENT
// =====================================
export const createAppointment = async (appointmentData) => {
  const response = await api.post(
    "/appointments",
    appointmentData
  );

  return response.data;
};

// =====================================
// UPDATE / RESCHEDULE APPOINTMENT
// =====================================
export const updateAppointment = async (
  appointmentId,
  appointmentData
) => {
  const response = await api.patch(
    `/appointments/${appointmentId}`,
    appointmentData
  );

  return response.data;
};

// =====================================
// UPDATE APPOINTMENT STATUS
// =====================================
export const updateAppointmentStatus = async (
  appointmentId,
  status
) => {
  const response = await api.patch(
    `/appointments/${appointmentId}/status`,
    { status }
  );

  return response.data;
};

// =====================================
// DELETE APPOINTMENT
// =====================================
export const deleteAppointment = async (appointmentId) => {
  const response = await api.delete(
    `/appointments/${appointmentId}`
  );

  return response.data;
};
