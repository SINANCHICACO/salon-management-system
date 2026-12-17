
import api from "./api";

// =====================================
// DASHBOARD
// =====================================

export const getAdminDashboardStats = async () => {
  const response = await api.get("/admin/dashboard");
  return response.data;
};

// =====================================
// OWNERS
// =====================================

export const getAllOwners = async (params = {}) => {
  const response = await api.get("/admin/owners", { params });
  return response.data;
};

export const createOwner = async (ownerData) => {
  const response = await api.post("/admin/owners", ownerData);
  return response.data;
};

export const updateOwner = async (id, ownerData) => {
  const response = await api.patch(`/admin/owners/${id}`, ownerData);
  return response.data;
};

export const updateOwnerStatus = async (id, status) => {
  const response = await api.patch(`/admin/owners/${id}/status`, {
    status,
  });
  return response.data;
};

export const deleteOwner = async (id) => {
  const response = await api.delete(`/admin/owners/${id}`);
  return response.data;
};

// =====================================
// BUSINESS REQUESTS
// =====================================

export const getBusinessRequests = async () => {
  const response = await api.get("/admin/business-requests");
  return response.data;
};

export const approveBusinessRequest = async (id) => {
  const response = await api.patch(
    `/admin/business-requests/${id}/approve`
  );
  return response.data;
};

export const rejectBusinessRequest = async (id, reason) => {
  const response = await api.patch(
    `/admin/business-requests/${id}/reject`,
    { reason }
  );
  return response.data;
};

// =====================================
// BUSINESS MANAGEMENT
// =====================================

export const getAllBusinesses = async (params = {}) => {
  const response = await api.get("/admin/businesses", { params });
  return response.data;
};

export const getBusinessDetails = async (id) => {
  const response = await api.get(`/admin/businesses/${id}`);
  return response.data;
};

export const suspendBusiness = async (id) => {
  const response = await api.patch(`/admin/businesses/${id}/suspend`);
  return response.data;
};

export const reactivateBusiness = async (id) => {
  const response = await api.patch(`/admin/businesses/${id}/reactivate`);
  return response.data;
};

// =====================================
// SUBSCRIPTION PLANS
// =====================================

export const getAllPlans = async () => {
  const response = await api.get("/admin/plans");
  return response.data;
};

export const createPlan = async (planData) => {
  const response = await api.post("/admin/plans", planData);
  return response.data;
};

export const updatePlan = async (id, planData) => {
  const response = await api.patch(`/admin/plans/${id}`, planData);
  return response.data;
};

export const togglePlanStatus = async (id) => {
  const response = await api.patch(`/admin/plans/${id}/toggle-status`);
  return response.data;
};

export const deletePlan = async (id) => {
  const response = await api.delete(`/admin/plans/${id}`);
  return response.data;
};
// =====================================
// SUBSCRIPTION MANAGEMENT
// =====================================

export const getAllSubscriptions = async (params = {}) => {
  const response = await api.get("/admin/subscriptions", { params });
  return response.data;
};

export const createSubscription = async (subscriptionData) => {
  const response = await api.post("/admin/subscriptions", subscriptionData);
  return response.data;
};

export const getSubscriptionDetails = async (id) => {
  const response = await api.get(`/admin/subscriptions/${id}`);
  return response.data;
};

export const updateSubscription = async (id, subscriptionData) => {
  const response = await api.patch(
    `/admin/subscriptions/${id}`,
    subscriptionData
  );
  return response.data;
};

export const renewSubscription = async (id, renewalData = {}) => {
  const response = await api.patch(
    `/admin/subscriptions/${id}/renew`,
    renewalData
  );
  return response.data;
};

// =====================================
// PAYMENTS
// =====================================

export const getAllPayments = async (params = {}) => {
  const response = await api.get("/admin/payments", { params });
  return response.data;
};

export const createPayment = async (paymentData) => {
  const response = await api.post("/admin/payments", paymentData);
  return response.data;
};

export const getPaymentDetails = async (id) => {
  const response = await api.get(`/admin/payments/${id}`);
  return response.data;
};

export const updatePayment = async (id, paymentData) => {
  const response = await api.patch(`/admin/payments/${id}`, paymentData);
  return response.data;
};

// =====================================
// SUPPORT TICKETS
// =====================================

export const getAllSupportTickets = async (params = {}) => {
  const response = await api.get("/admin/support", { params });
  return response.data;
};

export const getSupportTicketDetails = async (id) => {
  const response = await api.get(`/admin/support/${id}`);
  return response.data;
};

export const createSupportTicket = async (ticketData) => {
  const response = await api.post("/admin/support", ticketData);
  return response.data;
};

export const updateSupportTicket = async (id, ticketData) => {
  const response = await api.patch(`/admin/support/${id}`, ticketData);
  return response.data;
};

export const addSupportReply = async (id, message) => {
  const response = await api.post(
    `/admin/support/${id}/replies`,
    { message }
  );
  return response.data;
};

export const deleteSubscription = async (id) => {
  const response = await api.delete(`/admin/subscriptions/${id}`);
  return response.data;
};


 // =====================================
 // ACTIVITY LOGS
 // =====================================

export const getAllActivityLogs = async (params = {}) => {
  const response = await api.get("/admin/activity-logs", {
    params,
  });

  return response.data;
};


// =====================================
// UPDATE BUSINESS
// =====================================

export const updateBusiness = async (id, data) => {
  const response = await api.patch(
    `/admin/businesses/${id}`,
    data
  );

  return response.data;
};

// =====================================
// DELETE BUSINESS
// =====================================

export const deleteBusiness = async (id) => {
  const response = await api.delete(
    `/admin/businesses/${id}`
  );

  return response.data;
};