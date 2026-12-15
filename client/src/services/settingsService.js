import api from "./api";

// Get settings for the active business
export const getSettings = async () => {
  const response = await api.get("/settings");
  return response.data;
};

// Save settings for the active business
export const updateSettings = async (data) => {
  const response = await api.put("/settings", data);
  return response.data;
};


// Upload salon logo or public website cover image
export const uploadSettingsImage = async (type, file) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await api.post(
    `/settings/images/${type}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};
