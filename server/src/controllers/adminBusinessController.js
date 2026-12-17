
import mongoose from "mongoose";
import Business from "../models/Business.js";
import Branch from "../models/Branch.js";
import logActivity from "../utils/logActivity.js";
import createNotification from "../utils/createNotification.js";
import Appointment from "../models/Appointment.js";
import Invoice from "../models/Invoice.js";
import Subscription from "../models/Subscription.js";
// Escape user input before using it in a MongoDB regular expression.
const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Reusable population for business records.
const businessPopulation = [
  {
    path: "owner",
    select: "name email phone",
  },
  {
    path: "approvedBy",
    select: "name email",
  },
  {
    path: "subscription",
    populate: {
      path: "plan",
      select: "name price duration branches employees",
    },
  },
];

// =====================================
// GET BUSINESS REGISTRATION REQUESTS
// =====================================

export const getBusinessRequests = async (req, res) => {
  try {
    const businesses = await Business.find()
      .populate(businessPopulation)
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: businesses.length,
      businesses,
    });
  } catch (error) {
    console.error("Fetch business requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve business requests.",
    });
  }
};

// =====================================
// APPROVE A PENDING BUSINESS
// =====================================

export const approveBusiness = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    const business = await Business.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "pending",
      },
      {
        $set: {
          status: "active",
          approvedAt: new Date(),
          approvedBy: req.user._id,
          rejectionReason: "",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate(businessPopulation);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Pending business request not found.",
      });
    }

    await logActivity({
      performedBy: req.user._id,
      action: "BUSINESS_APPROVED",
      category: "Business",
      description: `Approved business ${business.name}`,
      targetType: "Business",
      targetId: business._id,
      metadata: {
        businessName: business.name,
        status: business.status,
      },
    });

    // Create notification for the salon owner.
    await createNotification({
      recipient: business.owner?._id,
      business: business._id,
      type: "business_approved",
      title: "Business Approved!",
      message: `Your business "${business.name}" has been approved. You can now access your salon dashboard.`,
      actionUrl: "/dashboard",
      metadata: {
        businessName: business.name,
        status: business.status,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Business approved successfully.",
      business,
    });
  } catch (error) {
    console.error("Approve business error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to approve this business.",
    });
  }
};

// =====================================
// REJECT A PENDING BUSINESS
// =====================================

export const rejectBusiness = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    const { reason } = req.body;

    if (
      typeof reason !== "string" ||
      !reason.trim() ||
      reason.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message:
          "A rejection reason is required (maximum 1000 characters).",
      });
    }

    const business = await Business.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "pending",
      },
      {
        $set: {
          status: "rejected",
          rejectionReason: reason.trim(),
          approvedAt: null,
          approvedBy: null,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate(businessPopulation);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Pending business request not found.",
      });
    }

    await logActivity({
      performedBy: req.user._id,
      action: "BUSINESS_REJECTED",
      category: "Business",
      description: `Rejected business ${business.name}`,
      targetType: "Business",
      targetId: business._id,
      metadata: {
        businessName: business.name,
        status: business.status,
      },
    });

    // Create notification for the salon owner.
    await createNotification({
      recipient: business.owner?._id,
      business: business._id,
      type: "business_rejected",
      title: "Business Registration Rejected",
      message: `Your business "${business.name}" was rejected. Reason: ${reason.trim()}`,
      actionUrl: "/dashboard",
      metadata: {
        businessName: business.name,
        status: business.status,
        rejectionReason: reason.trim(),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Business rejected successfully.",
      business,
    });
  } catch (error) {
    console.error("Reject business error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reject this business.",
    });
  }
};

// =====================================
// GET ALL BUSINESSES WITH SEARCH,
// FILTER AND PAGINATION
// =====================================

export const getAllBusinesses = async (req, res) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim().slice(0, 100)
        : "";

    const allowedStatuses = [
      "pending",
      "active",
      "rejected",
      "suspended",
    ];

    const status =
      typeof req.query.status === "string"
        ? req.query.status.toLowerCase()
        : "";

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business status filter.",
      });
    }

    const page = Math.max(
      1,
      Math.min(100000, Number.parseInt(req.query.page, 10) || 1)
    );

    const limit = Math.max(
      1,
      Math.min(100, Number.parseInt(req.query.limit, 10) || 20)
    );

    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), "i");

      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
        { city: searchRegex },
        { state: searchRegex },
        { businessType: searchRegex },
        { slug: searchRegex },
      ];
    }

    const [businesses, total, statusCounts] = await Promise.all([
      Business.find(filter)
        .populate(businessPopulation)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Business.countDocuments(filter),

      Business.aggregate([
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
      ]),
    ]);

    const businessIds = businesses.map((business) => business._id);

    const branchCounts = businessIds.length
      ? await Branch.aggregate([
          {
            $match: {
              business: {
                $in: businessIds,
              },
            },
          },
          {
            $group: {
              _id: "$business",
              count: {
                $sum: 1,
              },
            },
          },
        ])
      : [];

    const branchCountMap = new Map(
      branchCounts.map((item) => [
        String(item._id),
        item.count,
      ])
    );

    const formattedBusinesses = businesses.map((business) => ({
      ...business,
      branchCount: branchCountMap.get(String(business._id)) || 0,
    }));

    const counts = {
      total: 0,
      pending: 0,
      active: 0,
      rejected: 0,
      suspended: 0,
    };

    for (const item of statusCounts) {
      counts[item._id] = item.count;
      counts.total += item.count;
    }

    return res.status(200).json({
      success: true,
      businesses: formattedBusinesses,
      counts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Fetch all businesses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve businesses.",
    });
  }
};

// =====================================
// GET SINGLE BUSINESS DETAILS
// =====================================

export const getBusinessDetails = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    const business = await Business.findById(req.params.id)
      .populate(businessPopulation)
      .lean();

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found.",
      });
    }

    const branches = await Branch.find({
      business: business._id,
    })
      .select(
        "name code type manager phone email city state status createdAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      business: {
        ...business,
        branchCount: branches.length,
      },
      branches,
    });
  } catch (error) {
    console.error("Fetch business details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve business details.",
    });
  }
};

// =====================================
// SUSPEND AN ACTIVE BUSINESS
// This does not suspend or deactivate
// the owner's User account.
// =====================================

export const suspendBusiness = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    const business = await Business.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "active",
      },
      {
        $set: {
          status: "suspended",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate(businessPopulation);

    if (!business) {
      return res.status(404).json({
        success: false,
        message:
          "Active business not found. It may already be suspended or inactive.",
      });
    }

    await logActivity({
      performedBy: req.user._id,
      action: "BUSINESS_SUSPENDED",
      category: "Business",
      description: `Suspended business ${business.name}`,
      targetType: "Business",
      targetId: business._id,
      metadata: {
        businessName: business.name,
        status: business.status,
      },
    });

    // Create notification for the salon owner.
    await createNotification({
      recipient: business.owner?._id,
      business: business._id,
      type: "business_suspended",
      title: "Business Suspended",
      message: `Your business "${business.name}" has been suspended. Please contact support for assistance.`,
      actionUrl: "/dashboard",
      metadata: {
        businessName: business.name,
        status: business.status,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Business suspended successfully.",
      business,
    });
  } catch (error) {
    console.error("Suspend business error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to suspend this business.",
    });
  }
};

// =====================================
// REACTIVATE A SUSPENDED BUSINESS
// =====================================

export const reactivateBusiness = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    const business = await Business.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "suspended",
      },
      {
        $set: {
          status: "active",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate(businessPopulation);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Suspended business not found.",
      });
    }

    await logActivity({
      performedBy: req.user._id,
      action: "BUSINESS_REACTIVATED",
      category: "Business",
      description: `Reactivated business ${business.name}`,
      targetType: "Business",
      targetId: business._id,
      metadata: {
        businessName: business.name,
        status: business.status,
      },
    });

    // Create notification for the salon owner.
    await createNotification({
      recipient: business.owner?._id,
      business: business._id,
      type: "business_reactivated",
      title: "Business Reactivated!",
      message: `Your business "${business.name}" has been reactivated. You can access your salon dashboard again.`,
      actionUrl: "/dashboard",
      metadata: {
        businessName: business.name,
        status: business.status,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Business reactivated successfully.",
      business,
    });
  } catch (error) {
    console.error("Reactivate business error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reactivate this business.",
    });
  }
};


 // =====================================
 // UPDATE BUSINESS DETAILS (SUPER ADMIN)
 // =====================================

 export const updateBusiness = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    const allowedFields = [
      "name",
      "businessType",
      "email",
      "phone",
      "address",
      "city",
      "state",
      "pincode",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "string") {
          return res.status(400).json({
            success: false,
            message: `Invalid value for ${field}.`,
          });
        }

        updates[field] = req.body[field].trim();
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid business details were provided.",
      });
    }

    if (updates.name !== undefined && !updates.name) {
      return res.status(400).json({
        success: false,
        message: "Business name is required.",
      });
    }

    const validBusinessTypes = [
      "Beauty Salon",
      "Hair Salon",
      "Spa",
      "Barbershop",
      "Nail Salon",
      "Unisex Salon",
      "Other",
    ];

    if (
      updates.businessType !== undefined &&
      !validBusinessTypes.includes(updates.businessType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid business type.",
      });
    }

    if (updates.email) {
      updates.email = updates.email.toLowerCase();
    }

    const business = await Business.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).populate(businessPopulation);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found.",
      });
    }

    await logActivity({
      performedBy: req.user._id,
      action: "BUSINESS_UPDATED",
      category: "Business",
      description: `Updated business ${business.name}`,
      targetType: "Business",
      targetId: business._id,
      metadata: {
        businessName: business.name,
        updatedFields: Object.keys(updates),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Business details updated successfully.",
      business,
    });
  } catch (error) {
    console.error("Update business error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update business details.",
    });
  }
};


// =====================================
// DELETE BUSINESS (SUPER ADMIN)
// =====================================

export const deleteBusiness = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid business ID.",
      });
    }

    const business = await Business.findById(id)
      .select("_id name owner subscription");

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found.",
      });
    }

    // Check all records that must be preserved.
    const [
      appointmentCount,
      branchCount,
      invoiceCount,
      subscriptionCount,
    ] = await Promise.all([
      Appointment.countDocuments({
        business: business._id,
      }),

      Branch.countDocuments({
        business: business._id,
      }),

      Invoice.countDocuments({
        business: business._id,
      }),

      Subscription.countDocuments({
        $or: [
          { business: business._id },
          ...(business.subscription
            ? [{ _id: business.subscription }]
            : []),
        ],
      }),
    ]);

    const dependencies = {
      appointments: appointmentCount,
      branches: branchCount,
      invoices: invoiceCount,
      subscriptions: subscriptionCount,
    };

    const hasRelatedRecords = Object.values(
      dependencies
    ).some((count) => count > 0);

    if (hasRelatedRecords) {
      return res.status(409).json({
        success: false,
        message:
          "This salon cannot be permanently deleted because it has associated records. Suspend it instead to preserve its history.",
        dependencies,
      });
    }

    // Delete only the business document.
    // Never delete the owner account.
    const deletedBusiness = await Business.findOneAndDelete({
      _id: business._id,
    });

    if (!deletedBusiness) {
      return res.status(409).json({
        success: false,
        message:
          "The business could not be deleted. Please refresh and try again.",
      });
    }

    await logActivity({
      performedBy: req.user._id,
      action: "BUSINESS_DELETED",
      category: "Business",
      description: `Deleted business ${business.name}`,
      targetType: "Business",
      targetId: business._id,
      metadata: {
        businessName: business.name,
        owner: business.owner,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Business deleted successfully.",
      businessId: business._id,
    });
  } catch (error) {
    console.error("Delete business error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete this business.",
    });
  }
};
