
import api from "./api";

export const getDashboard = async () => {
  const response = await api.get("/dashboard");
  return response.data;
};

export const getOverallDashboard = async (filters = {}) => {
  const response = await api.get("/dashboard/overall", {
    params: filters,
  });

  return response.data;
};
