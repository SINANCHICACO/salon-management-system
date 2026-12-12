
import mongoose from "mongoose";
import SubscriptionPlan from "../models/SubscriptionPlan.js";
import Subscription from "../models/Subscription.js";

// GET ALL SUBSCRIPTION PLANS
export const getAllPlans = async (req, res) => {
  try {
    const plans = await SubscriptionPlan.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    console.error("Get plans error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve subscription plans.",
    });
  }
};

// CREATE SUBSCRIPTION PLAN
export const createPlan = async (req, res) => {
  try {
    const {
      name,
      price,
      duration,
      branches,
      employees,
      status,
    } = req.body;

    if (
      !name?.trim() ||
      price === undefined ||
      price === "" ||
      duration === undefined ||
      duration === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Plan name, price and duration are required.",
      });
    }

    const plan = await SubscriptionPlan.create({
      name: name.trim(),
      price,
      duration,
      branches: branches ?? 1,
      employees: employees ?? 1,
      status: status || "Active",
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Subscription plan created successfully.",
      plan,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A plan with this name already exists.",
      });
    }

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create plan error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create subscription plan.",
    });
  }
};

// UPDATE SUBSCRIPTION PLAN
export const updatePlan = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan ID.",
      });
    }

    const allowedFields = [
      "name",
      "price",
      "duration",
      "branches",
      "employees",
      "status",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] =
          field === "name" && typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
      }
    });

    if (updates.name !== undefined && !updates.name) {
      return res.status(400).json({
        success: false,
        message: "Plan name cannot be empty.",
      });
    }

    const plan = await SubscriptionPlan.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subscription plan updated successfully.",
      plan,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A plan with this name already exists.",
      });
    }

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Update plan error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update subscription plan.",
    });
  }
};

// CHANGE PLAN STATUS
export const togglePlanStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan ID.",
      });
    }

    const plan = await SubscriptionPlan.findById(id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found.",
      });
    }

    plan.status =
      plan.status === "Active" ? "Inactive" : "Active";

    await plan.save();

    return res.status(200).json({
      success: true,
      message: `Plan ${plan.status.toLowerCase()} successfully.`,
      plan,
    });
  } catch (error) {
    console.error("Toggle plan status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change plan status.",
    });
  }
};

// DELETE SUBSCRIPTION PLAN
export const deletePlan = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan ID.",
      });
    }

    const plan = await SubscriptionPlan.findById(id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found.",
      });
    }

    // Prevent deletion if any subscription uses this plan
    const assignedSubscription = await Subscription.exists({
      plan: id,
    });

    if (assignedSubscription) {
      return res.status(409).json({
        success: false,
        message:
          "This plan is already assigned to a subscription and cannot be deleted.",
      });
    }

    await plan.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Subscription plan deleted successfully.",
    });
  } catch (error) {
    console.error("Delete plan error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete subscription plan.",
    });
  }
};
