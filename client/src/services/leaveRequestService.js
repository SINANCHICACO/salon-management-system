import api from "./api";

// Get all leave requests
export const getLeaveRequests = async () => {
  const response = await api.get("/leave-requests");

  return response.data;
};

// Create a leave request
export const createLeaveRequest = async (data) => {
  const response = await api.post("/leave-requests", data);

  return response.data;
};

// Approve or reject a leave request
export const updateLeaveRequestStatus = async (id, status) => {
  const response = await api.patch(
    `/leave-requests/${id}/status`,
    { status }
  );

  return response.data;
};