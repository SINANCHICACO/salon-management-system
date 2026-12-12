
import api from "./api";

// ==========================================
// SUPPLIER SERVICE
// ==========================================

// Get all suppliers
export const getSuppliers = async () => {
  try {
    const response = await api.get("/suppliers");
    return response.data;
  } catch (error) {
    console.error(
      "Get suppliers error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Get supplier by ID
export const getSupplierById = async (id) => {
  try {
    if (!id) {
      throw new Error("Supplier ID is required.");
    }

    const response = await api.get(`/suppliers/${id}`);
    return response.data;
  } catch (error) {
    console.error(
      "Get supplier error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Create supplier
export const createSupplier = async (data) => {
  try {
    const response = await api.post("/suppliers", data);
    return response.data;
  } catch (error) {
    console.error(
      "Create supplier error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Update supplier
export const updateSupplier = async (id, data) => {
  try {
    if (!id) {
      throw new Error("Supplier ID is required.");
    }

    const response = await api.put(`/suppliers/${id}`, data);
    return response.data;
  } catch (error) {
    console.error(
      "Update supplier error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Activate / deactivate supplier
export const toggleSupplierStatus = async (id) => {
  try {
    if (!id) {
      throw new Error("Supplier ID is required.");
    }

    const response = await api.patch(
      `/suppliers/${id}/toggle-status`
    );

    return response.data;
  } catch (error) {
    console.error(
      "Toggle supplier status error:",
      error.response?.data || error.message
    );
    throw error;
  }
};
