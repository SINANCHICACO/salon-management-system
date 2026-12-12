
import MembershipPlan from "../models/MembershipPlan.js";
import ServicePackagePlan from "../models/ServicePackagePlan.js";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getList = async (Model, req, res, searchFields) => {
  try {
    const { search, status } = req.query;

    const filter = {
      business: req.business._id,
    };

    if (status && status !== "All") {
      filter.status = status;
    }

    if (search?.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");

      filter.$or = searchFields.map((field) => ({
        [field]: regex,
      }));
    }

    const items = await Model.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch plans.",
      error: error.message,
    });
  }
};

const createPlan = async (Model, req, res, fields) => {
  try {
    const data = {};

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        data[field] = req.body[field];
      }
    }

    for (const field of fields) {
      if (
        field !== "description" &&
        field !== "benefits" &&
        (data[field] === undefined || data[field] === "")
      ) {
        return res.status(400).json({
          message: `${field} is required.`,
        });
      }
    }

    const plan = await Model.create({
      ...data,
      business: req.business._id,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Plan created successfully.",
      data: plan,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to create plan.",
      error: error.message,
    });
  }
};

const updatePlan = async (Model, req, res, fields) => {
  try {
    const updates = {};

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update.",
      });
    }

    const plan = await Model.findOneAndUpdate(
      {
        _id: req.params.id,
        business: req.business._id,
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!plan) {
      return res.status(404).json({
        message: "Plan not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Plan updated successfully.",
      data: plan,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update plan.",
      error: error.message,
    });
  }
};

const updatePlanStatus = async (Model, req, res) => {
  try {
    const { status } = req.body;

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Active or Inactive.",
      });
    }

    const plan = await Model.findOneAndUpdate(
      {
        _id: req.params.id,
        business: req.business._id,
      },
      {
        $set: { status },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!plan) {
      return res.status(404).json({
        message: "Plan not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Plan status updated successfully.",
      data: plan,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update plan status.",
      error: error.message,
    });
  }
};

const deletePlan = async (Model, req, res) => {
  try {
    const plan = await Model.findOneAndDelete({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!plan) {
      return res.status(404).json({
        message: "Plan not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Plan deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete plan.",
      error: error.message,
    });
  }
};

// --------------------------------------------------
// MEMBERSHIP PLANS
// --------------------------------------------------

const membershipFields = [
  "name",
  "price",
  "duration",
  "durationUnit",
  "discount",
  "benefits",
  "status",
];

export const getMembershipPlans = (req, res) =>
  getList(MembershipPlan, req, res, ["name", "benefits"]);

export const createMembershipPlan = (req, res) =>
  createPlan(MembershipPlan, req, res, membershipFields);

export const updateMembershipPlan = (req, res) =>
  updatePlan(MembershipPlan, req, res, membershipFields);

export const updateMembershipPlanStatus = (req, res) =>
  updatePlanStatus(MembershipPlan, req, res);

export const deleteMembershipPlan = (req, res) =>
  deletePlan(MembershipPlan, req, res);

// --------------------------------------------------
// SERVICE PACKAGE PLANS
// --------------------------------------------------

const packageFields = [
  "name",
  "service",
  "visits",
  "price",
  "validity",
  "description",
  "status",
];

export const getServicePackagePlans = (req, res) =>
  getList(ServicePackagePlan, req, res, [
    "name",
    "service",
    "description",
  ]);

export const createServicePackagePlan = (req, res) =>
  createPlan(ServicePackagePlan, req, res, packageFields);

export const updateServicePackagePlan = (req, res) =>
  updatePlan(ServicePackagePlan, req, res, packageFields);

export const updateServicePackagePlanStatus = (req, res) =>
  updatePlanStatus(ServicePackagePlan, req, res);

export const deleteServicePackagePlan = (req, res) =>
  deletePlan(ServicePackagePlan, req, res);
