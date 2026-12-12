
import api from "./api";

// Get all stock movements with optional filters
export const getStockMovements = async (params = {}) => {
  const response = await api.get("/stock-movements", {
    params,
  });

  return response.data;
};

// Get stock movement history for one product
export const getProductStockMovements = async (productId) => {
  const response = await api.get(
    `/stock-movements/product/${productId}`
  );

  return response.data;
};
