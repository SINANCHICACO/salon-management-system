
import api from "./api";

// ==========================================
// EXPENSE SERVICE
// ==========================================

// Get all expenses with optional filters
export const getExpenses = async (params = {}) => {
  try {
    const response = await api.get("/expenses", { params });
    return response.data;
  } catch (error) {
    console.error(
      "Get expenses error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Get a single expense
export const getExpenseById = async (id) => {
  try {
    if (!id) {
      throw new Error("Expense ID is required.");
    }

    const response = await api.get(`/expenses/${id}`);
    return response.data;
  } catch (error) {
    console.error(
      "Get expense error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Create a new expense
export const createExpense = async (data) => {
  try {
    if (!data || typeof data !== "object") {
      throw new Error("Valid expense data is required.");
    }

    const response = await api.post("/expenses", data);
    return response.data;
  } catch (error) {
    console.error(
      "Create expense error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Update an expense
export const updateExpense = async (id, data) => {
  try {
    if (!id) {
      throw new Error("Expense ID is required.");
    }

    const response = await api.put(`/expenses/${id}`, data);
    return response.data;
  } catch (error) {
    console.error(
      "Update expense error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Delete an expense
export const deleteExpense = async (id) => {
  try {
    if (!id) {
      throw new Error("Expense ID is required.");
    }

    const response = await api.delete(`/expenses/${id}`);
    return response.data;
  } catch (error) {
    console.error(
      "Delete expense error:",
      error.response?.data || error.message
    );
    throw error;
  }
};
