
import api from "./api";

// Get all inventory products
export const getInventory = async () => {
  const response = await api.get("/inventory");
  return response.data;
};

// Get one inventory product
export const getInventoryById = async (id) => {
  const response = await api.get(`/inventory/${id}`);
  return response.data;
};

// Add a new inventory product
export const createInventory = async (data) => {
  const response = await api.post("/inventory", data);
  return response.data;
};

// Update inventory product details
export const updateInventory = async (id, data) => {
  const response = await api.put(`/inventory/${id}`, data);
  return response.data;
};

// Adjust stock quantity
export const adjustInventoryStock = async (id, data) => {
  const response = await api.patch(
    `/inventory/${id}/stock`,
    data
  );
  return response.data;
};

// Delete an inventory product
export const deleteInventory = async (id) => {
  const response = await api.delete(`/inventory/${id}`);
  return response.data;
};
