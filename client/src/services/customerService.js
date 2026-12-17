
import api from "./api";

// =====================================
// SALON OWNER CUSTOMER APIs
// =====================================

// GET ALL CUSTOMERS
export const getCustomers = async () => {
  const response = await api.get("/customers");
  return response.data;
};

// CREATE CUSTOMER
export const createCustomer = async (customerData) => {
  const response = await api.post("/customers", customerData);
  return response.data;
};

// UPDATE CUSTOMER
export const updateCustomer = async (customerId, customerData) => {
  const response = await api.patch(
    `/customers/${customerId}`,
    customerData
  );

  return response.data;
};

// UPDATE CUSTOMER STATUS
export const updateCustomerStatus = async (customerId, status) => {
  const response = await api.patch(
    `/customers/${customerId}/status`,
    { status }
  );

  return response.data;
};

// DELETE CUSTOMER
export const deleteCustomer = async (customerId) => {
  const response = await api.delete(`/customers/${customerId}`);
  return response.data;
};


// =====================================
// EMPLOYEE CUSTOMER APIs
// =====================================

// GET ALL CUSTOMERS
export const getEmployeeCustomers = async () => {
  const response = await api.get("/customers/employee");
  return response.data;
};

// CREATE CUSTOMER
export const createEmployeeCustomer = async (customerData) => {
  const response = await api.post(
    "/customers/employee",
    customerData
  );

  return response.data;
};

// UPDATE CUSTOMER
export const updateEmployeeCustomer = async (
  customerId,
  customerData
) => {
  const response = await api.patch(
    `/customers/employee/${customerId}`,
    customerData
  );

  return response.data;
};

// UPDATE CUSTOMER STATUS
export const updateEmployeeCustomerStatus = async (
  customerId,
  status
) => {
  const response = await api.patch(
    `/customers/employee/${customerId}/status`,
    { status }
  );

  return response.data;
};

// DELETE CUSTOMER
export const deleteEmployeeCustomer = async (customerId) => {
  const response = await api.delete(
    `/customers/employee/${customerId}`
  );

  return response.data;
};


// =====================================
// DEFAULT EXPORT
// =====================================

export default {
  getCustomers,
  createCustomer,
  updateCustomer,
  updateCustomerStatus,
  deleteCustomer,

  getEmployeeCustomers,
  createEmployeeCustomer,
  updateEmployeeCustomer,
  updateEmployeeCustomerStatus,
  deleteEmployeeCustomer,
};
