
import api from "./api";

export const registerBusiness = async (businessData) => {
  const response = await api.post("/businesses", businessData);
  return response.data;
};

export const getMyBusinesses = async () => {
  const response = await api.get("/businesses/my-businesses");
  return response.data;
};

export const dismissBusinessCard = async (businessId) => {
  const response = await api.patch(
    `/businesses/${businessId}/dismiss`
  );
  return response.data;
};

export const updateBusinessName = async (businessId, name) => {
  const response = await api.patch(
    `/businesses/${businessId}/name`,
    { name }
  );

  return response.data;
};