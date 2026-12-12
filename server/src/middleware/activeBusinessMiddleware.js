
import mongoose from "mongoose";
import Business from "../models/Business.js";

// Verify that the selected business belongs to the logged-in owner
// and has been approved by the Super Admin.
export const requireActiveBusiness = async (req, res, next) => {
  try {
    const businessId = req.headers["x-business-id"];

    if (!businessId) {
      return res.status(400).json({
        success: false,
        message: "Please select a business before continuing.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(businessId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business selection.",
      });
    }

    const business = await Business.findOne({
      _id: businessId,
      owner: req.user._id,
      status: "active",
    });

    if (!business) {
      return res.status(403).json({
        success: false,
        message:
          "You do not have access to this business, or it has not been approved.",
      });
    }

    // Attach the verified business to the request.
    req.business = business;

    next();
  } catch (error) {
    console.error("Active business middleware error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify the selected business.",
    });
  }
};
