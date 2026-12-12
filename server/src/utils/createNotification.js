
import Notification from "../models/Notification.js";

const createNotification = async ({
  recipient,
  business,
  type,
  title,
  message,
  actionUrl = "",
  metadata = {},
}) => {
  try {
    if (!recipient || !type || !title || !message) {
      throw new Error("Required notification fields are missing.");
    }

    return await Notification.create({
      recipient,
      business: business || null,
      type,
      title,
      message,
      actionUrl,
      metadata,
    });
  } catch (error) {
    // Notification failure should not undo the main business action.
    console.error("Create notification error:", error);
    return null;
  }
};

export default createNotification;
