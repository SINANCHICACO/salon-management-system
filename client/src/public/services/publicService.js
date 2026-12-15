
import api from "../../services/api";

// Fetch all active salons
export const getPublicBusinesses = async () => {
  const response = await api.get("/public/businesses");
  return response.data.businesses || [];
};

// Fetch an individual salon website using its slug
export const getPublicSalonBySlug = async (slug) => {
  const response = await api.get(
    `/public/salons/${encodeURIComponent(slug)}`
  );

  return response.data;
};


export const getPublicAvailability = async (slug, date, serviceId) => {
  const response = await api.get(
    `/public/salons/${encodeURIComponent(slug)}/availability`,
    {
      params: { date, serviceId },
    }
  );

  return response.data;
};

export const createPublicBooking = async (slug, bookingData) => {
  const response = await api.post(
    `/public/salons/${encodeURIComponent(slug)}/bookings`,
    bookingData
  );

  return response.data;
};
