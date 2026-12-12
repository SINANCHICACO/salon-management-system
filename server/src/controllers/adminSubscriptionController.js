
import mongoose from "mongoose";

import Subscription from "../models/Subscription.js";
import SubscriptionPlan from "../models/SubscriptionPlan.js";
import Business from "../models/Business.js";
import Payment from "../models/Payment.js";
import User from "../models/User.js";

// =====================================
// HELPERS
// =====================================

const isValidId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const validStatuses = [
  "Trial",
  "Active",
  "Expired",
  "Suspended",
  "Cancelled",
];

const validPaymentStatuses = [
  "Pending",
  "Paid",
  "Unpaid",
  "Trial",
];

// Get the owner of a subscription.
// Supports older subscriptions linked only to a business.
const getSubscriptionOwner = async (subscription) => {
  if (subscription.owner) {
    return subscription.owner;
  }

  if (subscription.business) {
    const business = await Business.findById(
      subscription.business
    ).select("owner");

    return business?.owner || null;
  }

  return null;
};

// Attach owner's businesses to a subscription response.
const attachOwnerBusinesses = async (subscription) => {
  const data = subscription.toObject
    ? subscription.toObject()
    : { ...subscription };

  let ownerId = data.owner?._id || data.owner;

  if (!ownerId && data.business) {
    const businessId = data.business._id || data.business;

    const business = await Business.findById(businessId)
      .select("owner");

    ownerId = business?.owner;
  }

  if (ownerId) {
    data.businesses = await Business.find({
      owner: ownerId,
    })
      .select(
        "name businessType email phone city state status slug"
      )
      .sort({ createdAt: -1 })
      .lean();

    if (!data.owner || !data.owner.name) {
      data.owner = await User.findById(ownerId)
        .select("name email phone status role")
        .lean();
    }
  } else {
    data.businesses = [];
  }

  return data;
};

// Create payment record when subscription is marked Paid.
const createSubscriptionPayment = async ({
  subscription,
  receivedBy,
}) => {
  if (subscription.paymentStatus !== "Paid") {
    return null;
  }

  const ownerId = await getSubscriptionOwner(subscription);

  if (!ownerId) {
    throw new Error(
      "Unable to identify the owner for this subscription payment."
    );
  }

  return Payment.create({
    owner: ownerId,

    // Keep the legacy business reference if available.
    business: subscription.business || null,

    subscription: subscription._id,
    amount: subscription.amount,
    paymentDate: new Date(),
    paymentMethod: "Other",
    status: "Paid",
    notes:
      "Automatically recorded when subscription was marked as Paid.",
    receivedBy,
  });
};

// Populate common subscription information.
const populateSubscription = (query) => {
  return query
    .populate("owner", "name email phone status role")
    .populate("business", "name email phone city state status")
    .populate(
      "plan",
      "name price duration branches employees"
    )
    .populate("createdBy", "name email");
};

// =====================================
// GET ALL SUBSCRIPTIONS
// =====================================

export const getAllSubscriptions = async (req, res) => {
  try {
    const {
      search = "",
      status,
      page = 1,
      limit = 50,
    } = req.query;

    const currentPage = Math.max(
      1,
      Number.parseInt(page, 10) || 1
    );

    const pageLimit = Math.min(
      100,
      Math.max(1, Number.parseInt(limit, 10) || 50)
    );

    const filter = {};

    if (status && validStatuses.includes(status)) {
      filter.status = status;
    }

    let subscriptions = await populateSubscription(
      Subscription.find(filter)
        .sort({ createdAt: -1 })
    ).lean();

    // Attach the owner to legacy business subscriptions.
    subscriptions = await Promise.all(
      subscriptions.map(async (subscription) => {
        if (!subscription.owner && subscription.business) {
          const businessId =
            subscription.business._id ||
            subscription.business;

          const business = await Business.findById(
            businessId
          )
            .populate("owner", "name email phone status role")
            .lean();

          if (business?.owner) {
            subscription.owner = business.owner;
          }
        }

        return attachOwnerBusinesses(subscription);
      })
    );

    // Search owner, salon, plan and subscription details.
    if (search.trim()) {
      const query = search.trim().toLowerCase();

      subscriptions = subscriptions.filter(
        (subscription) => {
          const ownerName =
            subscription.owner?.name || "";

          const ownerEmail =
            subscription.owner?.email || "";

          const planName =
            subscription.plan?.name || "";

          const salonNames = (
            subscription.businesses || []
          )
            .map((business) => business.name || "")
            .join(" ");

          const statusText =
            subscription.status || "";

          const paymentText =
            subscription.paymentStatus || "";

          return [
            ownerName,
            ownerEmail,
            planName,
            salonNames,
            statusText,
            paymentText,
            subscription._id,
          ].some((value) =>
            String(value)
              .toLowerCase()
              .includes(query)
          );
        }
      );
    }

    const total = subscriptions.length;

    const paginatedSubscriptions =
      subscriptions.slice(
        (currentPage - 1) * pageLimit,
        currentPage * pageLimit
      );

    return res.status(200).json({
      success: true,
      count: total,
      pagination: {
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit),
      },
      subscriptions: paginatedSubscriptions,
    });
  } catch (error) {
    console.error(
      "Get subscriptions error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to load subscriptions.",
    });
  }
};

// =====================================
// CREATE SUBSCRIPTION FOR OWNER
// =====================================

export const createSubscription = async (req, res) => {
  try {
    const {
      owner,
      plan,
      startDate,
      endDate,
      amount,
      status,
      paymentStatus,
      notes,
    } = req.body;

    if (!owner || !plan || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message:
          "Owner, plan, start date and end date are required.",
      });
    }

    if (!isValidId(owner) || !isValidId(plan)) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner or plan selection.",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid subscription dates.",
      });
    }

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription status.",
      });
    }

    if (
      paymentStatus &&
      !validPaymentStatuses.includes(paymentStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    // Verify owner.
    const ownerRecord = await User.findOne({
      _id: owner,
      role: "salon_owner",
    });

    if (!ownerRecord) {
      return res.status(404).json({
        success: false,
        message: "Salon owner not found.",
      });
    }

    if (ownerRecord.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "This owner account is not active.",
      });
    }

    // Verify plan.
    const planRecord =
      await SubscriptionPlan.findById(plan);

    if (!planRecord) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found.",
      });
    }

    if (planRecord.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "This subscription plan is inactive.",
      });
    }

    // Find all salons belonging to this owner.
    const ownerBusinesses = await Business.find({
      owner,
    }).select("_id");

    const businessIds = ownerBusinesses.map(
      (business) => business._id
    );

    // Prevent a duplicate active subscription.
    // This also checks older business-based records.
    const existingConditions = [
      { owner },
    ];

    if (businessIds.length > 0) {
      existingConditions.push({
        business: { $in: businessIds },
      });
    }

    const existingSubscription =
      await Subscription.findOne({
        $and: [
          { $or: existingConditions },
          {
            status: { $in: ["Trial", "Active"] },
          },
          {
            endDate: { $gt: new Date() },
          },
        ],
      });

    if (existingSubscription) {
      return res.status(409).json({
        success: false,
        message:
          "This owner already has an active subscription. Renew or update the existing subscription instead.",
      });
    }

    const subscriptionAmount =
      amount === undefined ||
      amount === null ||
      amount === ""
        ? planRecord.price
        : Number(amount);

    if (
      !Number.isFinite(subscriptionAmount) ||
      subscriptionAmount < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid subscription amount.",
      });
    }

    const subscription = await Subscription.create({
      owner,
      business: null,
      plan,
      startDate: start,
      endDate: end,
      amount: subscriptionAmount,
      status: status || "Active",
      paymentStatus: paymentStatus || "Pending",
      notes,
      createdBy: req.user._id,
    });

    // Automatically record payment when marked Paid.
    await createSubscriptionPayment({
      subscription,
      receivedBy: req.user._id,
    });

    const populatedSubscription =
      await populateSubscription(
        Subscription.findById(subscription._id)
      );

    const responseData =
      await attachOwnerBusinesses(
        populatedSubscription
      );

    return res.status(201).json({
      success: true,
      message:
        "Subscription assigned to owner successfully.",
      subscription: responseData,
    });
  } catch (error) {
    console.error(
      "Create subscription error:",
      error
    );

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to assign subscription.",
    });
  }
};

// =====================================
// GET SINGLE SUBSCRIPTION
// =====================================

export const getSubscriptionDetails = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
      });
    }

    const subscription =
      await populateSubscription(
        Subscription.findById(id)
      );

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    const responseData =
      await attachOwnerBusinesses(subscription);

    return res.status(200).json({
      success: true,
      subscription: responseData,
    });
  } catch (error) {
    console.error(
      "Get subscription details error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to load subscription details.",
    });
  }
};

// =====================================
// UPDATE SUBSCRIPTION
// =====================================

export const updateSubscription = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
      });
    }

    const subscription =
      await Subscription.findById(id);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    const previousPaymentStatus =
      subscription.paymentStatus;

    const allowedFields = [
      "startDate",
      "endDate",
      "amount",
      "status",
      "paymentStatus",
      "notes",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        subscription[field] = req.body[field];
      }
    }

    if (!validStatuses.includes(subscription.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription status.",
      });
    }

    if (
      !validPaymentStatuses.includes(
        subscription.paymentStatus
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    if (
      !Number.isFinite(Number(subscription.amount)) ||
      Number(subscription.amount) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription amount.",
      });
    }

    if (
      Number.isNaN(
        new Date(subscription.startDate).getTime()
      ) ||
      Number.isNaN(
        new Date(subscription.endDate).getTime()
      ) ||
      new Date(subscription.endDate) <=
        new Date(subscription.startDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "End date must be after the start date.",
      });
    }

    await subscription.save();

    // Create payment when changed to Paid.
    if (subscription.paymentStatus === "Paid") {
      const existingPaidPayment =
        await Payment.findOne({
          subscription: subscription._id,
          status: "Paid",
        });

      if (
        previousPaymentStatus !== "Paid" ||
        !existingPaidPayment
      ) {
        await createSubscriptionPayment({
          subscription,
          receivedBy: req.user._id,
        });
      }
    }

    const updatedSubscription =
      await populateSubscription(
        Subscription.findById(id)
      );

    const responseData =
      await attachOwnerBusinesses(
        updatedSubscription
      );

    return res.status(200).json({
      success: true,
      message: "Subscription updated successfully.",
      subscription: responseData,
    });
  } catch (error) {
    console.error(
      "Update subscription error:",
      error
    );

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update subscription.",
    });
  }
};

// =====================================
// RENEW SUBSCRIPTION
// =====================================

export const renewSubscription = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      startDate,
      endDate,
      amount,
      paymentStatus,
    } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
      });
    }

    const subscription =
      await Subscription.findById(id);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    if (subscription.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled subscriptions cannot be renewed.",
      });
    }

    const start = startDate
      ? new Date(startDate)
      : new Date(
          Math.max(
            Date.now(),
            new Date(subscription.endDate).getTime()
          )
        );

    const end = endDate ? new Date(endDate) : null;

    if (
      Number.isNaN(start.getTime()) ||
      (endDate && Number.isNaN(end.getTime()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid renewal dates.",
      });
    }

    if (end && end <= start) {
      return res.status(400).json({
        success: false,
        message: "Renewal end date must be after the start date.",
      });
    }

    if (
      paymentStatus &&
      !validPaymentStatuses.includes(paymentStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    const ownerId =
      await getSubscriptionOwner(subscription);

    if (!ownerId) {
      return res.status(400).json({
        success: false,
        message:
          "The owner for this subscription could not be identified.",
      });
    }

    const ownerRecord = await User.findById(ownerId);

    if (!ownerRecord || ownerRecord.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "The subscription owner is not active.",
      });
    }

    const planRecord =
      await SubscriptionPlan.findById(
        subscription.plan
      );

    if (!planRecord) {
      return res.status(404).json({
        success: false,
        message: "The original subscription plan no longer exists.",
      });
    }

    if (planRecord.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "The assigned plan is inactive and cannot be renewed.",
      });
    }

    const renewalEnd = end || new Date(start);

    if (!end) {
      renewalEnd.setDate(
        renewalEnd.getDate() + planRecord.duration
      );
    }

    const renewalAmount =
      amount === undefined ||
      amount === null ||
      amount === ""
        ? planRecord.price
        : Number(amount);

    if (
      !Number.isFinite(renewalAmount) ||
      renewalAmount < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid renewal amount.",
      });
    }

    subscription.owner = ownerId;
    subscription.startDate = start;
    subscription.endDate = renewalEnd;
    subscription.amount = renewalAmount;
    subscription.status = "Active";
    subscription.paymentStatus =
      paymentStatus || "Pending";

    await subscription.save();

    // Record a separate payment for each paid renewal.
    await createSubscriptionPayment({
      subscription,
      receivedBy: req.user._id,
    });

    const renewedSubscription =
      await populateSubscription(
        Subscription.findById(id)
      );

    const responseData =
      await attachOwnerBusinesses(
        renewedSubscription
      );

    return res.status(200).json({
      success: true,
      message: "Subscription renewed successfully.",
      subscription: responseData,
    });
  } catch (error) {
    console.error(
      "Renew subscription error:",
      error
    );

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to renew subscription.",
    });
  }
};

// =====================================
// DELETE SUBSCRIPTION
// =====================================

export const deleteSubscription = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
      });
    }

    const subscription =
      await Subscription.findById(id);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    // Preserve financial history.
    const existingPayment = await Payment.exists({
      subscription: id,
    });

    if (existingPayment) {
      return res.status(409).json({
        success: false,
        message:
          "This subscription has payment records and cannot be deleted. Cancel it instead to preserve payment history.",
      });
    }

    await Business.updateMany(
      { subscription: subscription._id },
      { $set: { subscription: null } }
    );

    await subscription.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Subscription deleted successfully.",
    });
  } catch (error) {
    console.error(
      "Delete subscription error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to delete subscription.",
    });
  }
};
