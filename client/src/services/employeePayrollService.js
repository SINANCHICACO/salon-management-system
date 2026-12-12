
import api from "./api";

// Get payroll records for a selected month
export const getPayrolls = async (month) => {
  const response = await api.get("/employee-payroll", {
    params: { month },
  });

  return response.data;
};

// Create employee payroll
export const createPayroll = async (data) => {
  const response = await api.post("/employee-payroll", data);

  return response.data;
};

// Update payroll details
export const updatePayroll = async (id, data) => {
  const response = await api.patch(
    `/employee-payroll/${id}`,
    data
  );

  return response.data;
};

// Mark payroll as paid
export const markPayrollPaid = async (id) => {
  const response = await api.patch(
    `/employee-payroll/${id}/paid`
  );

  return response.data;
};
