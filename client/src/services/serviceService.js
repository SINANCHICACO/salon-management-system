import api from "./api";

// =====================================
// OWNER + EMPLOYEE SERVICE APIs
// =====================================

// Get all owner services
export const getServices = async () => {
  const response = await api.get("/services");
  return response.data;
};

// Get services for employee's assigned business
export const getEmployeeServices = async () => {
  const response = await api.get("/services/employee");
  return response.data;
};

// Create a service
export const createService = async (data, mode = "owner") => {
  const endpoint =
    mode === "employee" ? "/services/employee" : "/services";

  const response = await api.post(endpoint, data);
  return response.data;
};

// Update an existing service
export const updateService = async (id, data, mode = "owner") => {
  const endpoint =
    mode === "employee"
      ? `/services/employee/${id}`
      : `/services/${id}`;

  const response = await api.patch(endpoint, data);
  return response.data;
};

// Activate or deactivate a service
export const updateServiceStatus = async (
  id,
  status,
  mode = "owner"
) => {
  const endpoint =
    mode === "employee"
      ? `/services/employee/${id}/status`
      : `/services/${id}/status`;

  const response = await api.patch(endpoint, { status });
  return response.data;
};

// Upload or replace service image
export const uploadServiceImage = async (
  id,
  file,
  mode = "owner"
) => {
  const formData = new FormData();
  formData.append("image", file);

  const endpoint =
    mode === "employee"
      ? `/services/employee/${id}/image`
      : `/services/${id}/image`;

  const response = await api.post(endpoint, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

// =====================================
// DEFAULT EXPORT
// =====================================

const serviceService = {
  getServices,
  getEmployeeServices,
  createService,
  updateService,
  updateServiceStatus,
  uploadServiceImage,
};

export default serviceService;