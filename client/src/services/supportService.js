
import api from "./api";

// Get all support tickets for the active business
export const getMySupportTickets = async (params = {}) => {
  const response = await api.get("/support", { params });
  return response.data;
};

// Create a new support ticket
export const createMySupportTicket = async (ticketData) => {
  const response = await api.post("/support", ticketData);
  return response.data;
};

// Get single support ticket with conversation
export const getMySupportTicketDetails = async (id) => {
  const response = await api.get(`/support/${id}`);
  return response.data;
};

// Reply to a support ticket
export const addMySupportReply = async (id, message) => {
  const response = await api.post(`/support/${id}/replies`, {
    message,
  });

  return response.data;
};
