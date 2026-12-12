
import api from "./api";

// ==========================================
// PURCHASE SERVICE
// ==========================================

// Get all purchases
export const getPurchases = async () => {
  try {
    const response = await api.get("/purchases");
    return response.data;
  } catch (error) {
    console.error(
      "Get purchases error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Get a single purchase
export const getPurchaseById = async (id) => {
  try {
    if (!id) {
      throw new Error("Purchase ID is required.");
    }

    const response = await api.get(`/purchases/${id}`);
    return response.data;
  } catch (error) {
    console.error(
      "Get purchase error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Create a new purchase order
export const createPurchase = async (data) => {
  try {
    if (!data || typeof data !== "object") {
      throw new Error("Valid purchase data is required.");
    }

    const response = await api.post("/purchases", data);
    return response.data;
  } catch (error) {
    console.error(
      "Create purchase error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Receive purchase and update inventory
export const receivePurchase = async (id) => {
  try {
    if (!id) {
      throw new Error("Purchase ID is required.");
    }

    const response = await api.patch(`/purchases/${id}/receive`);
    return response.data;
  } catch (error) {
    console.error(
      "Receive purchase error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Record supplier payment
export const recordPurchasePayment = async (id, data) => {
  try {
    if (!id) {
      throw new Error("Purchase ID is required.");
    }

    if (!data || !Number.isFinite(Number(data.amount)) || Number(data.amount) <= 0) {
      throw new Error("Enter a valid payment amount.");
    }

    const response = await api.patch(`/purchases/${id}/payment`, data);
    return response.data;
  } catch (error) {
    console.error(
      "Record purchase payment error:",
      error.response?.data || error.message
    );
    throw error;
  }
};
