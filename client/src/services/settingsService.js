import api from "./api";

// Get settings for the active business
export const getSettings = async () => {
  const response = await api.get("/settings");
  return response.data;
};

// Save settings for the active business
export const updateSettings = async (data) => {
  const response = await api.put("/settings", data);
  return response.data;
};