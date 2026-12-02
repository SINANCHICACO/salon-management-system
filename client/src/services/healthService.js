
import api from "./api";

export const checkBackendConnection = async () => {
  const response = await api.get("/health");
  return response.data;
};
