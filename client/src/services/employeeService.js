
import api from "./api";

// =====================================
// OWNER EMPLOYEE APIs
// =====================================

// Get all employees
export const getEmployees = async () => {
  const response = await api.get("/employees");
  return response.data;
};

// Add a new employee
export const createEmployee = async (data) => {
  const response = await api.post("/employees", data);
  return response.data;
};

// Update employee details
export const updateEmployee = async (id, data) => {
  const response = await api.patch(`/employees/${id}`, data);
  return response.data;
};

// Activate or deactivate employee
export const updateEmployeeStatus = async (id, status) => {
  const response = await api.patch(`/employees/${id}/status`, {
    status,
  });

  return response.data;
};

// =====================================
// EMPLOYEE PROFILE API
// =====================================

// Get logged-in employee's own profile
export const getMyEmployeeProfile = async () => {
  const response = await api.get("/employees/me");
  return response.data;
};

// =====================================
// DEFAULT EXPORT
// =====================================

const employeeService = {
  getEmployees,
  createEmployee,
  updateEmployee,
  updateEmployeeStatus,
  getMyEmployeeProfile,
};

export default employeeService;
