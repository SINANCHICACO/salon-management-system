
import api from "./api";

// Get all employees and their schedules
export const getEmployeeSchedules = async () => {
  const response = await api.get("/employee-schedules");
  return response.data;
};

// Create or update an employee schedule
export const saveEmployeeSchedule = async (employeeId, data) => {
  const response = await api.put(
    `/employee-schedules/${employeeId}`,
    data
  );

  return response.data;
};

const employeeScheduleService = {
  getEmployeeSchedules,
  saveEmployeeSchedule,
};

export default employeeScheduleService;
