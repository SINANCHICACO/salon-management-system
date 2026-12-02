
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../src/models/User.js";

dotenv.config();

const createSuperAdmin = async () => {
  try {
    // Validate required environment variables
    const { SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD } =
      process.env;

    if (!SUPER_ADMIN_NAME || !SUPER_ADMIN_EMAIL || !SUPER_ADMIN_PASSWORD) {
      throw new Error("Super Admin environment variables are missing.");
    }

    if (SUPER_ADMIN_PASSWORD.length < 8) {
      throw new Error("Super Admin password must contain at least 8 characters.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const email = SUPER_ADMIN_EMAIL.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === "super_admin") {
        console.log("A Super Admin with this email already exists.");
      } else {
        console.log("This email already belongs to another account.");
      }

      return;
    }

    const admin = await User.create({
      name: SUPER_ADMIN_NAME.trim(),
      email,
      password: SUPER_ADMIN_PASSWORD,
      role: "super_admin",
      status: "active",
    });

    console.log("Super Admin created successfully!");
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);
  } catch (error) {
    console.error("Super Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createSuperAdmin();
