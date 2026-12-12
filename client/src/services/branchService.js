import api from "./api";

// Get all branches
export const getBranches = async () => {
  const response = await api.get("/branches");
  return response.data;
};

// Get a single branch
export const getBranchById = async (id) => {
  const response = await api.get(`/branches/${id}`);
  return response.data;
};

// Create a branch
export const createBranch = async (data) => {
  const response = await api.post("/branches", data);
  return response.data;
};

// Update branch details
export const updateBranch = async (id, data) => {
  const response = await api.put(`/branches/${id}`, data);
  return response.data;
};

// Activate or deactivate a branch
export const updateBranchStatus = async (id, status) => {
  const response = await api.patch(`/branches/${id}/status`, {
    status,
  });
  return response.data;
};