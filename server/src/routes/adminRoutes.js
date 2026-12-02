
import express from "express";
import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Only Super Admin can access this route
router.get(
  "/dashboard",
  protect,
  authorize("super_admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to the Super Admin API.",
      user: req.user.name,
    });
  }
);

export default router;
