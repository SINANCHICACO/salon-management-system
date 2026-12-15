
import mongoose from "mongoose";
import Business from "../models/Business.js";

// Resolve and verify the business for the authenticated user.
export const requireActiveBusiness = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    let business = null;

    // SALON OWNER: use the selected business from the sidebar.
    if (req.user.role === "salon_owner") {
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

      business = await Business.findOne({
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
    }

    // EMPLOYEE: always use their assigned business.
    // Ignore any business ID sent in request headers.
    else if (req.user.role === "employee") {
      if (!req.employee?.business) {
        return res.status(403).json({
          success: false,
          message: "No business is assigned to this employee.",
        });
      }

      business = await Business.findOne({
        _id: req.employee.business,
        status: "active",
      });

      if (!business) {
        return res.status(403).json({
          success: false,
          message: "Your assigned business is unavailable.",
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this business.",
      });
    }

    // Attach the verified business to the request.
    req.business = business;

    return next();
  } catch (error) {
    console.error("Business middleware error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify business access.",
    });
  }
};
