
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Employee from "../models/Employee.js";
import Business from "../models/Business.js";

// Verify whether the user is logged in
export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
    }

    if (!process.env.JWT_ACCESS_SECRET) {
      throw new Error("JWT_ACCESS_SECRET is missing.");
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET
    );

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active.",
      });
    }

    // Validate employee account and its salon
    if (user.role === "employee") {
      if (!user.employee) {
        return res.status(403).json({
          success: false,
          message: "Employee account is not properly linked.",
        });
      }

      const employee = await Employee.findOne({
        _id: user.employee,
        user: user._id,
        loginEnabled: true,
        status: "Active",
      });

      if (!employee) {
        return res.status(403).json({
          success: false,
          message:
            "Employee access is disabled. Please contact your salon owner.",
        });
      }

      const business = await Business.findOne({
        _id: employee.business,
        status: "active",
      });

      if (!business) {
        return res.status(403).json({
          success: false,
          message: "Your salon is currently unavailable.",
        });
      }

      req.employee = employee;
      req.business = business;
    }

    // Attach authenticated user
    req.user = user;


    return next();
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token.",
      });
    }

    console.error("Authentication middleware error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication verification failed.",
    });
  }
};

// Restrict access based on user roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    return next();
  };
};
