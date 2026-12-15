
import api from "./api";

// Get all services
export const getServices = async () => {
  const response = await api.get("/services");
  return response.data;
};

// Create a new service
export const createService = async (data) => {
  const response = await api.post("/services", data);
  return response.data;
};

// Update an existing service
export const updateService = async (id, data) => {
  const response = await api.patch(`/services/${id}`, data);
  return response.data;
};

// Activate or deactivate a service
export const updateServiceStatus = async (id, status) => {
  const response = await api.patch(`/services/${id}/status`, {
    status,
  });

  return response.data;
};

const serviceService = {
  getServices,
  createService,
  updateService,
  updateServiceStatus,
};



export const uploadServiceImage = async (id, file) => {
  const formData = new FormData();

  formData.append("image", file);

  const response = await api.post(
    `/services/${id}/image`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};



export default serviceService;
