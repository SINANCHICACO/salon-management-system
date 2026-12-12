
import api from "./api";

// ==================================================
// MEMBERSHIP PLANS
// ==================================================

export const getMembershipPlans = async (params = {}) => {
  const response = await api.get("/memberships/plans", { params });
  return response.data;
};

export const createMembershipPlan = async (data) => {
  const response = await api.post("/memberships/plans", data);
  return response.data;
};

export const updateMembershipPlan = async (id, data) => {
  const response = await api.put(`/memberships/plans/${id}`, data);
  return response.data;
};

export const updateMembershipPlanStatus = async (id, status) => {
  const response = await api.patch(`/memberships/plans/${id}/status`, {
    status,
  });
  return response.data;
};

export const deleteMembershipPlan = async (id) => {
  const response = await api.delete(`/memberships/plans/${id}`);
  return response.data;
};

// ==================================================
// SERVICE PACKAGE PLANS
// ==================================================

export const getServicePackagePlans = async (params = {}) => {
  const response = await api.get("/memberships/packages", { params });
  return response.data;
};

export const createServicePackagePlan = async (data) => {
  const response = await api.post("/memberships/packages", data);
  return response.data;
};

export const updateServicePackagePlan = async (id, data) => {
  const response = await api.put(`/memberships/packages/${id}`, data);
  return response.data;
};

export const updateServicePackagePlanStatus = async (id, status) => {
  const response = await api.patch(`/memberships/packages/${id}/status`, {
    status,
  });
  return response.data;
};

export const deleteServicePackagePlan = async (id) => {
  const response = await api.delete(`/memberships/packages/${id}`);
  return response.data;
};

// ==================================================
// CUSTOMER MEMBERSHIPS
// ==================================================

export const getCustomerMemberships = async (params = {}) => {
  const response = await api.get("/customer-memberships", { params });
  return response.data;
};

export const getCustomerMembershipById = async (id) => {
  const response = await api.get(`/customer-memberships/${id}`);
  return response.data;
};

export const createCustomerMembership = async (data) => {
  const response = await api.post("/customer-memberships", data);
  return response.data;
};

export const updateCustomerMembershipStatus = async (id, status) => {
  const response = await api.patch(
    `/customer-memberships/${id}/status`,
    { status }
  );
  return response.data;
};

export const updateMembershipPaymentStatus = async (id, paymentStatus) => {
  const response = await api.patch(
    `/customer-memberships/${id}/payment`,
    { paymentStatus }
  );
  return response.data;
};

// ==================================================
// CUSTOMER SERVICE PACKAGES
// ==================================================

export const getCustomerPackages = async (params = {}) => {
  const response = await api.get("/customer-packages", { params });
  return response.data;
};

export const getCustomerPackageById = async (id) => {
  const response = await api.get(`/customer-packages/${id}`);
  return response.data;
};

export const createCustomerPackage = async (data) => {
  const response = await api.post("/customer-packages", data);
  return response.data;
};

export const useCustomerPackageVisit = async (id) => {
  const response = await api.patch(`/customer-packages/${id}/use`);
  return response.data;
};

export const updateCustomerPackageStatus = async (id, status) => {
  const response = await api.patch(
    `/customer-packages/${id}/status`,
    { status }
  );
  return response.data;
};

export const updateCustomerPackagePaymentStatus = async (
  id,
  paymentStatus
) => {
  const response = await api.patch(
    `/customer-packages/${id}/payment`,
    { paymentStatus }
  );
  return response.data;
};
