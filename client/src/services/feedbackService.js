import api from "./api";

// Get all feedback
export const getFeedback = async (params = {}) => {
  const response = await api.get("/feedback", { params });
  return response.data;
};

// Get single feedback
export const getFeedbackById = async (id) => {
  const response = await api.get(`/feedback/${id}`);
  return response.data;
};

// Update feedback status
export const updateFeedbackStatus = async (id, status) => {
  const response = await api.patch(`/feedback/${id}/status`, {
    status,
  });

  return response.data;
};

// Respond to feedback
export const respondToFeedback = async (id, responseText) => {
  const response = await api.patch(`/feedback/${id}/response`, {
    response: responseText,
  });

  return response.data;
};