
import api from "./api";

// =====================================
// GET ALL APPOINTMENTS (OWNER)
// =====================================
export const getAppointments = async () => {
  const response = await api.get("/appointments");
  return response.data;
};

// =====================================
// CREATE APPOINTMENT (OWNER)
// =====================================
export const createAppointment = async (appointmentData) => {
  const response = await api.post(
    "/appointments",
    appointmentData
  );

  return response.data;
};

// =====================================
// UPDATE / RESCHEDULE APPOINTMENT (OWNER)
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
// UPDATE APPOINTMENT STATUS (OWNER)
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
// DELETE APPOINTMENT (OWNER)
// =====================================
export const deleteAppointment = async (appointmentId) => {
  const response = await api.delete(
    `/appointments/${appointmentId}`
  );

  return response.data;
};

// =====================================
// GET LOGGED-IN EMPLOYEE APPOINTMENTS
// =====================================
export const getMyAppointments = async () => {
  const response = await api.get("/employee-appointments");
  return response.data;
};

// =====================================
// GET EMPLOYEE SERVICES
// =====================================
export const getMyServices = async () => {
  const response = await api.get(
    "/employee-appointments/services"
  );

  return response.data;
};

// =====================================
// CREATE EMPLOYEE WALK-IN
// =====================================
export const createMyWalkIn = async (walkInData) => {
  const response = await api.post(
    "/employee-appointments/walk-in",
    walkInData
  );

  return response.data;
};
