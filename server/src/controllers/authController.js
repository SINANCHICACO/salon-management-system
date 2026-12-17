
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Employee from "../models/Employee.js";
import Business from "../models/Business.js";

// Generate JWT token
const generateToken = (userId, tokenVersion = 0) => {
  if (!process.env.JWT_ACCESS_SECRET) {
    throw new Error("JWT_ACCESS_SECRET is missing in server/.env");
  }

  return jwt.sign(
    { id: userId, tokenVersion },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "1d" }
  );
};

// Shared cookie configuration
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000,
};

// Public registration: can only create Salon Owner accounts
export const register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 2 characters.",
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      phone: typeof phone === "string" ? phone.trim() : "",
      password,
      role: "salon_owner",
    });

    const token = generateToken(
      user._id,
      user.tokenVersion ?? 0
    );

    res.cookie("token", token, cookieOptions);

    return res.status(201).json({
      success: true,
      message: "Account registered successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        mustChangePassword: user.mustChangePassword || false,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
};


// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active. Please contact support.",
      });
    }

    let employeeDetails = null;

    // Validate employee account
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

      employeeDetails = {
        id: employee._id,
        name: employee.name,
        jobRole: employee.role,
        department: employee.department,
        branch: employee.branch,
        businessId: employee.business,
        permissions: employee.permissions || [],
      };
    }

    const token = generateToken(
      user._id,
      user.tokenVersion ?? 0
    );

    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        mustChangePassword: Boolean(user.mustChangePassword),
        employee: employeeDetails,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
};


// LOGOUT FROM ALL DEVICES
export const logout = async (req, res) => {
  let allSessionsInvalidated = false;

  try {
    const token = req.cookies?.token;

    if (token && process.env.JWT_ACCESS_SECRET) {
      try {
        const decoded = jwt.verify(
          token,
          process.env.JWT_ACCESS_SECRET
        );

        const tokenVersion = Number.isInteger(decoded.tokenVersion)
          ? decoded.tokenVersion
          : 0;

        if (decoded.id) {
          const user = await User.findById(decoded.id)
            .select("tokenVersion");

          // Prevent an old token from invalidating newer sessions.
          if (user && (user.tokenVersion ?? 0) === tokenVersion) {
            const versionCondition = tokenVersion === 0
              ? {
                  $or: [
                    { tokenVersion: 0 },
                    { tokenVersion: { $exists: false } },
                  ],
                }
              : { tokenVersion };

            const updateResult = await User.updateOne(
              {
                _id: user._id,
                ...versionCondition,
              },
              {
                $inc: { tokenVersion: 1 },
              }
            );

            allSessionsInvalidated =
              updateResult.modifiedCount === 1;
          }
        }
      } catch (tokenError) {
        // Invalid or expired tokens cannot invalidate other sessions.
        // The current browser cookie is still cleared below.
        if (
          tokenError.name !== "TokenExpiredError" &&
          tokenError.name !== "JsonWebTokenError"
        ) {
          throw tokenError;
        }
      }
    }
  } catch (error) {
    console.error("Logout session invalidation error:", error);

    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(500).json({
      success: false,
      message:
        "This device was signed out, but other sessions could not be invalidated. Please try again.",
    });
  }

  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    allSessionsInvalidated,
    message: allSessionsInvalidated
      ? "Logged out from all devices successfully."
      : "This device was signed out. No current session was available to invalidate other devices.",
  });
};


// GET CURRENT LOGGED-IN USER
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
      status: req.user.status,
      mustChangePassword: Boolean(req.user.mustChangePassword),

      employee: req.employee
        ? {
            id: req.employee._id,
            name: req.employee.name,
            jobRole: req.employee.role,
            department: req.employee.department,
            branch: req.employee.branch,
            businessId: req.employee.business,
            permissions: req.employee.permissions || [],
          }
        : null,
    },
  });
};


// CHANGE PASSWORD
export const changePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all password fields.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirmation do not match.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from the current password.",
      });
    }

    const user = await User.findById(req.user._id)
      .select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    const isPasswordCorrect =
      await user.comparePassword(currentPassword);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    user.password = newPassword;
    user.mustChangePassword = false;

    // Invalidate all previously issued sessions.
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;

    await user.save();

    // Keep the device performing the password change logged in.
    const refreshedToken = generateToken(
      user._id,
      user.tokenVersion
    );

    res.cookie("token", refreshedToken, cookieOptions);

    return res.status(200).json({
      success: true,
      message:
        "Password changed successfully. Other active sessions have been signed out.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
      },
    });
  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change password.",
    });
  }
};
