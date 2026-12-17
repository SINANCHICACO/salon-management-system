
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import User from "../models/User.js";
import Employee from "../models/Employee.js";
import Business from "../models/Business.js";

// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================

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
      process.env.JWT_ACCESS_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

    // ==========================================
    // JWT PAYLOAD VALIDATION
    // ==========================================

    if (
      !decoded ||
      typeof decoded !== "object" ||
      typeof decoded.id !== "string" ||
      !mongoose.isValidObjectId(decoded.id)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    if (
      decoded.tokenVersion !== undefined &&
      (
        !Number.isInteger(decoded.tokenVersion) ||
        decoded.tokenVersion < 0
      )
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    // ==========================================
    // FIND AUTHENTICATED USER
    // ==========================================

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    // ==========================================
    // TOKEN VERSION VALIDATION
    // ==========================================

    const tokenVersion =
      decoded.tokenVersion ?? 0;

    const currentTokenVersion =
      user.tokenVersion ?? 0;

    if (tokenVersion !== currentTokenVersion) {
      return res.status(401).json({
        success: false,
        message:
          "Your session has expired. Please log in again.",
      });
    }

    // ==========================================
    // ACCOUNT STATUS VALIDATION
    // ==========================================

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active.",
      });
    }

    // ==========================================
    // ROLE VALIDATION
    // ==========================================

    const validRoles = [
      "super_admin",
      "salon_owner",
      "employee",
    ];

    if (!validRoles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: "Invalid account role.",
      });
    }

    // ==========================================
    // EMPLOYEE ACCOUNT VALIDATION
    // ==========================================

    if (user.role === "employee") {
      if (!user.employee) {
        return res.status(403).json({
          success: false,
          message:
            "Employee account is not properly linked.",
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

      // Always use the employee's assigned business.
      // Never trust X-Business-Id for employee accounts.

      const business = await Business.findOne({
        _id: employee.business,
        status: "active",
      });

      if (!business) {
        return res.status(403).json({
          success: false,
          message:
            "Your salon is currently unavailable.",
        });
      }

      req.employee = employee;
      req.business = business;
    }

    // Attach authenticated user to request.
    req.user = user;

    return next();
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid or expired authentication token.",
      });
    }

    console.error(
      "Authentication middleware error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Authentication verification failed.",
    });
  }
};

// ==========================================
// ROLE AUTHORIZATION MIDDLEWARE
// ==========================================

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
        message:
          "You do not have permission to access this resource.",
      });
    }

    return next();
  };
};
