import api from "./api";

// Get all offers
export const getOffers = async (params = {}) => {
  const response = await api.get("/offers", { params });
  return response.data;
};

// Get a single offer
export const getOfferById = async (id) => {
  const response = await api.get(`/offers/${id}`);
  return response.data;
};

// Create offer
export const createOffer = async (data) => {
  const response = await api.post("/offers", data);
  return response.data;
};

// Update offer
export const updateOffer = async (id, data) => {
  const response = await api.put(`/offers/${id}`, data);
  return response.data;
};

// Update offer status
export const updateOfferStatus = async (id, status) => {
  const response = await api.patch(`/offers/${id}/status`, { status });
  return response.data;
};

// Delete offer
export const deleteOffer = async (id) => {
  const response = await api.delete(`/offers/${id}`);
  return response.data;
};