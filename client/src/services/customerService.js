
import api from "./api";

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

export default {
  getCustomers,
  createCustomer,
  updateCustomer,
  updateCustomerStatus,
  deleteCustomer,
};
