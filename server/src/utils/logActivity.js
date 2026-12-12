
import ActivityLog from "../models/ActivityLog.js";

const logActivity = async ({
  performedBy = null,
  action,
  category = "Other",
  description,
  targetType = "",
  targetId = null,
  metadata = {},
}) => {
  try {
    if (!action || !description) {
      console.error("Activity log requires action and description.");
      return null;
    }

    const activity = await ActivityLog.create({
      performedBy,
      action,
      category,
      description,
      targetType,
      targetId,
      metadata,
    });

    return activity;
  } catch (error) {
    // Logging failure should not interrupt the main operation.
    console.error("Activity logging failed:", error.message);
    return null;
  }
};

export default logActivity;
