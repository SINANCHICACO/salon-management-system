import api from "./api";

// =====================================
// OWNER INVOICE APIs
// =====================================

// Get all invoices
export const getInvoices = async (params = {}) => {
  const response = await api.get("/invoices", { params });
  return response.data;
};

// Get single invoice
export const getInvoiceById = async (id) => {
  const response = await api.get(`/invoices/${id}`);
  return response.data;
};

// Create invoice
export const createInvoice = async (data) => {
  const response = await api.post("/invoices", data);
  return response.data;
};

// Get invoice summary
export const getInvoiceSummary = async (params = {}) => {
  const response = await api.get("/invoices/summary", { params });
  return response.data;
};

// =====================================
// EMPLOYEE INVOICE APIs
// =====================================

// Get all invoices for assigned business
export const getEmployeeInvoices = async (params = {}) => {
  const response = await api.get("/invoices/employee", { params });
  return response.data;
};

// Get single employee invoice
export const getEmployeeInvoiceById = async (id) => {
  const response = await api.get(`/invoices/employee/${id}`);
  return response.data;
};

// Create invoice for assigned business
export const createEmployeeInvoice = async (data) => {
  const response = await api.post("/invoices/employee", data);
  return response.data;
};

// Get invoice summary for assigned business
export const getEmployeeInvoiceSummary = async (params = {}) => {
  const response = await api.get("/invoices/employee/summary", {
    params,
  });

  return response.data;
};

// =====================================
// DEFAULT EXPORT
// =====================================

const invoiceService = {
  getInvoices,
  getInvoiceById,
  createInvoice,
  getInvoiceSummary,

  getEmployeeInvoices,
  getEmployeeInvoiceById,
  createEmployeeInvoice,
  getEmployeeInvoiceSummary,
};

export const getBillableAppointments = async () => {
  const response = await api.get("/invoices/billable-appointments");
  return response.data;
};

export const getEmployeeBillableAppointments = async () => {
  const response = await api.get(
    "/invoices/employee/billable-appointments"
  );
  return response.data;
};
export default invoiceService;

