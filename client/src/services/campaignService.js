import api from "./api";

// Get all campaigns
export const getCampaigns = async (params = {}) => {
  const response = await api.get("/campaigns", { params });
  return response.data;
};

// Get a single campaign
export const getCampaignById = async (id) => {
  const response = await api.get(`/campaigns/${id}`);
  return response.data;
};

// Create campaign
export const createCampaign = async (data) => {
  const response = await api.post("/campaigns", data);
  return response.data;
};

// Update campaign
export const updateCampaign = async (id, data) => {
  const response = await api.put(`/campaigns/${id}`, data);
  return response.data;
};

// Update campaign status
export const updateCampaignStatus = async (id, status) => {
  const response = await api.patch(`/campaigns/${id}/status`, { status });
  return response.data;
};

// Delete campaign
export const deleteCampaign = async (id) => {
  const response = await api.delete(`/campaigns/${id}`);
  return response.data;
};