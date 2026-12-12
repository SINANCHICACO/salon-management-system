import mongoose from "mongoose";

import Payment from "../models/Payment.js";
import Business from "../models/Business.js";
import Subscription from "../models/Subscription.js";

const isValidId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const validPaymentMethods = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Card",
  "Cheque",
  "Other",
];

const validStatuses = [
  "Paid",
  "Pending",
  "Failed",
  "Refunded",
];

// =====================================
// AUTOMATIC SUBSCRIPTION PAYMENT SYNC
// =====================================

const syncSubscriptionPayments = async () => {
  const subscriptions = await Subscription.find({
    paymentStatus: {
      $in: ["Paid", "Pending", "Unpaid"],
    },
    amount: { $gt: 0 },
  }).lean();

  for (const subscription of subscriptions) {
    const paymentStatus =
      subscription.paymentStatus === "Paid"
        ? "Paid"
        : "Pending";

    let businessId = subscription.business || null;
    let ownerId = subscription.owner || null;

    // Support legacy subscriptions.
    if (!ownerId && businessId) {
      const business = await Business.findById(
        businessId
      )
        .select("owner")
        .lean();

      ownerId = business?.owner || null;
    }

    const existingPayment = await Payment.findOne({
      subscription: subscription._id,
      notes: {
        $in: [
          "Automatically synchronized from subscription.",
          "Automatically synced from paid subscription.",
        ],
      },
    });

    if (existingPayment) {
      existingPayment.owner = ownerId;
      existingPayment.business = businessId;
      existingPayment.amount = subscription.amount;
      existingPayment.status = paymentStatus;

      await existingPayment.save();
    } else {
      await Payment.create({
        owner: ownerId,
        business: businessId,
        subscription: subscription._id,
        amount: subscription.amount,
        paymentDate:
          subscription.updatedAt ||
          subscription.createdAt ||
          new Date(),
        paymentMethod: "Other",
        status: paymentStatus,
        notes:
          "Automatically synchronized from subscription.",
        receivedBy: subscription.createdBy,
      });
    }
  }
};

// =====================================
// GET ALL PAYMENTS
// =====================================

export const getAllPayments = async (req, res) => {
  try {
    await syncSubscriptionPayments();

    const {
      search = "",
      status,
      paymentMethod,
      business,
      owner,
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

    if (
      paymentMethod &&
      validPaymentMethods.includes(paymentMethod)
    ) {
      filter.paymentMethod = paymentMethod;
    }

    if (business) {
      if (!isValidId(business)) {
        return res.status(400).json({
          success: false,
          message: "Invalid business ID.",
        });
      }

      filter.business = business;
    }

    if (owner) {
      if (!isValidId(owner)) {
        return res.status(400).json({
          success: false,
          message: "Invalid owner ID.",
        });
      }

      filter.owner = owner;
    }

    let payments = await Payment.find(filter)
      .populate("owner", "name email")
      .populate(
        "business",
        "name email phone city state"
      )
      .populate({
        path: "subscription",
        select:
          "status startDate endDate amount paymentStatus plan",
        populate: {
          path: "plan",
          select: "name price duration branches employees",
        },
      })
      .populate("receivedBy", "name email")
      .sort({
        paymentDate: -1,
        createdAt: -1,
      })
      .lean();

    // Search across matching payment records.
    if (search.trim()) {
      const query = search.trim().toLowerCase();

      payments = payments.filter((payment) => {
        const ownerName = payment.owner?.name || "";
        const businessName = payment.business?.name || "";
        const transactionId =
          payment.transactionId || "";
        const receiptNumber =
          payment.receiptNumber || "";
        const planName =
          payment.subscription?.plan?.name || "";

        return (
          ownerName.toLowerCase().includes(query) ||
          businessName.toLowerCase().includes(query) ||
          transactionId.toLowerCase().includes(query) ||
          receiptNumber.toLowerCase().includes(query) ||
          planName.toLowerCase().includes(query) ||
          payment.paymentMethod
            .toLowerCase()
            .includes(query) ||
          payment.status.toLowerCase().includes(query) ||
          String(payment.amount).includes(query)
        );
      });
    }

    const total = payments.length;

    const paginatedPayments = payments.slice(
      (currentPage - 1) * pageLimit,
      currentPage * pageLimit
    );

    const summary = await Payment.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$status",
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      payments: paginatedPayments,
      count: total,
      pagination: {
        page: currentPage,
        limit: pageLimit,
        total,
        totalPages: Math.ceil(total / pageLimit),
      },
      summary,
    });
  } catch (error) {
    console.error("Get payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load payments.",
    });
  }
};

// =====================================
// RECORD NEW PAYMENT
// =====================================

export const createPayment = async (req, res) => {
  try {
    const {
      owner,
      business,
      subscription,
      amount,
      paymentDate,
      paymentMethod,
      transactionId,
      receiptNumber,
      status,
      notes,
    } = req.body;

    if (
      !subscription ||
      amount === undefined ||
      amount === null ||
      amount === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Subscription and amount are required.",
      });
    }

    if (
      !isValidId(subscription) ||
      (owner && !isValidId(owner)) ||
      (business && !isValidId(business))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner, business or subscription ID.",
      });
    }

    const paymentAmount = Number(amount);

    if (
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment amount must be greater than zero.",
      });
    }

    if (!validPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid payment method.",
      });
    }

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    const date = paymentDate
      ? new Date(paymentDate)
      : new Date();

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment date.",
      });
    }

    const subscriptionRecord =
      await Subscription.findById(subscription);

    if (!subscriptionRecord) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    let resolvedOwner =
      subscriptionRecord.owner || null;

    let resolvedBusiness =
      subscriptionRecord.business || null;

    // Resolve the owner for legacy business subscriptions.
    if (!resolvedOwner && resolvedBusiness) {
      const linkedBusiness = await Business.findById(
        resolvedBusiness
      )
        .select("owner")
        .lean();

      resolvedOwner = linkedBusiness?.owner || null;
    }

    // Validate the supplied owner.
    if (
      owner &&
      String(resolvedOwner) !== String(owner)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This subscription does not belong to the selected owner.",
      });
    }

    // Validate the supplied business.
    if (business) {
      const selectedBusiness =
        await Business.findById(business)
          .select("owner")
          .lean();

      if (!selectedBusiness) {
        return res.status(404).json({
          success: false,
          message: "Business not found.",
        });
      }

      const belongsToSubscription =
        String(resolvedBusiness || "") ===
          String(business) ||
        (
          resolvedOwner &&
          String(selectedBusiness.owner || "") ===
            String(resolvedOwner)
        );

      if (!belongsToSubscription) {
        return res.status(400).json({
          success: false,
          message:
            "This business does not belong to the selected subscription owner.",
        });
      }

      resolvedBusiness = business;
    }

    const payment = await Payment.create({
      owner: resolvedOwner,
      business: resolvedBusiness,
      subscription,
      amount: paymentAmount,
      paymentDate: date,
      paymentMethod,
      transactionId,
      receiptNumber,
      status: status || "Paid",
      notes,
      receivedBy: req.user._id,
    });

    // Update subscription payment status.
    if (payment.status === "Paid") {
      subscriptionRecord.paymentStatus = "Paid";
      await subscriptionRecord.save();
    } else if (payment.status === "Pending") {
      subscriptionRecord.paymentStatus = "Pending";
      await subscriptionRecord.save();
    }

    const populatedPayment = await Payment.findById(
      payment._id
    )
      .populate("owner", "name email")
      .populate(
        "business",
        "name email phone city state"
      )
      .populate({
        path: "subscription",
        populate: {
          path: "plan",
          select: "name price duration",
        },
      })
      .populate("receivedBy", "name email");

    return res.status(201).json({
      success: true,
      message: "Payment recorded successfully.",
      payment: populatedPayment,
    });
  } catch (error) {
    console.error("Create payment error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to record payment.",
    });
  }
};

// =====================================
// GET SINGLE PAYMENT
// =====================================

export const getPaymentDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    const payment = await Payment.findById(id)
      .populate("owner", "name email")
      .populate(
        "business",
        "name email phone city state address"
      )
      .populate({
        path: "subscription",
        populate: {
          path: "plan",
          select: "name price duration",
        },
      })
      .populate("receivedBy", "name email");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    return res.status(200).json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error("Get payment details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load payment details.",
    });
  }
};

// =====================================
// UPDATE PAYMENT
// =====================================

export const updatePayment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    const payment = await Payment.findById(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    const allowedFields = [
      "amount",
      "paymentDate",
      "paymentMethod",
      "transactionId",
      "receiptNumber",
      "status",
      "notes",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        payment[field] = req.body[field];
      }
    }

    if (
      !Number.isFinite(Number(payment.amount)) ||
      Number(payment.amount) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment amount must be greater than zero.",
      });
    }

    if (!validPaymentMethods.includes(payment.paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    if (!validStatuses.includes(payment.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    if (Number.isNaN(new Date(payment.paymentDate).getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment date.",
      });
    }

    await payment.save();

    // Keep subscription payment status in sync.
    const subscription = await Subscription.findById(
      payment.subscription
    );

    if (subscription) {
      if (payment.status === "Paid") {
        subscription.paymentStatus = "Paid";
      } else if (payment.status === "Pending") {
        subscription.paymentStatus = "Pending";
      } else if (
        ["Failed", "Refunded"].includes(payment.status)
      ) {
        subscription.paymentStatus = "Unpaid";
      }

      await subscription.save();
    }

    const updatedPayment = await Payment.findById(id)
      .populate("owner", "name email")
      .populate(
        "business",
        "name email phone city state"
      )
      .populate({
        path: "subscription",
        populate: {
          path: "plan",
          select: "name price duration",
        },
      })
      .populate("receivedBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Payment updated successfully.",
      payment: updatedPayment,
    });
  } catch (error) {
    console.error("Update payment error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update payment.",
    });
  }
};