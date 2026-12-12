import api from "./api";

// Get attendance for a selected date
export const getAttendance = async (date) => {
  const response = await api.get("/employee-attendance", {
    params: { date },
  });

  return response.data;
};

// Check in an employee
export const checkInEmployee = async (data) => {
  const response = await api.post(
    "/employee-attendance/check-in",
    data
  );

  return response.data;
};

// Check out an employee
export const checkOutEmployee = async (data) => {
  const response = await api.post(
    "/employee-attendance/check-out",
    data
  );

  return response.data;
};

// Mark an employee absent
export const markEmployeeAbsent = async (data) => {
  const response = await api.post(
    "/employee-attendance/mark-absent",
    data
  );

  return response.data;
};