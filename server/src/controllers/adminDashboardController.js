
import Business from "../models/Business.js";
import User from "../models/User.js";
import Branch from "../models/Branch.js";
import Subscription from "../models/Subscription.js";
import Payment from "../models/Payment.js";
import ActivityLog from "../models/ActivityLog.js";

// =====================================
// GET SUPER ADMIN DASHBOARD STATISTICS
// =====================================

export const getAdminDashboardStats = async (req, res) => {
  try {
    const [
      totalBusinesses,
      activeBusinesses,
      pendingBusinesses,
      rejectedBusinesses,
      suspendedBusinesses,
      totalOwners,
      totalBranches,

      // Subscription statistics
      totalSubscriptions,
      activeSubscriptions,
      expiredSubscriptions,
      pendingSubscriptions,

      // Payment statistics
      totalPayments,
      paidPayments,
      pendingPayments,
      failedPayments,
      refundedPayments,
      revenueResult,

      // Recent payments
      recentPayments,

      // Recent platform activity
      recentActivity,
    ] = await Promise.all([
      // =====================================
      // BUSINESS STATISTICS
      // =====================================

      Business.countDocuments(),

      Business.countDocuments({
        status: "active",
      }),

      Business.countDocuments({
        status: "pending",
      }),

      Business.countDocuments({
        status: "rejected",
      }),

      Business.countDocuments({
        status: "suspended",
      }),

      // =====================================
      // OWNER STATISTICS
      // =====================================

      User.countDocuments({
        role: "salon_owner",
      }),

      // =====================================
      // BRANCH STATISTICS
      // =====================================

      Branch.countDocuments(),

      // =====================================
      // SUBSCRIPTION STATISTICS
      // =====================================

      Subscription.countDocuments(),

      Subscription.countDocuments({
        status: "Active",
      }),

      Subscription.countDocuments({
        status: "Expired",
      }),

      Subscription.countDocuments({
        paymentStatus: "Pending",
      }),

      // =====================================
      // PAYMENT STATISTICS
      // =====================================

      Payment.countDocuments(),

      Payment.countDocuments({
        status: "Paid",
      }),

      Payment.countDocuments({
        status: "Pending",
      }),

      Payment.countDocuments({
        status: "Failed",
      }),

      Payment.countDocuments({
        status: "Refunded",
      }),

      // =====================================
      // TOTAL COLLECTED REVENUE
      // =====================================

      Payment.aggregate([
        {
          $match: {
            status: "Paid",
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: {
              $sum: "$amount",
            },
          },
        },
      ]),

      // =====================================
      // FIVE RECENT PAYMENTS
      // =====================================

      Payment.find()
        .populate("owner", "name email")
        .populate("business", "name")
        .populate({
          path: "subscription",
          populate: {
            path: "plan",
            select: "name",
          },
        })
        .populate("receivedBy", "name")
        .sort({
          paymentDate: -1,
          createdAt: -1,
        })
        .limit(5)
        .lean(),

      // =====================================
      // FIVE RECENT PLATFORM ACTIVITIES
      // =====================================

      ActivityLog.find()
        .populate("performedBy", "name email")
        .sort({
          createdAt: -1,
        })
        .limit(5)
        .lean(),
    ]);

    // =====================================
    // CALCULATE REVENUE
    // =====================================

    const totalRevenue =
      revenueResult[0]?.totalRevenue || 0;

    // =====================================
    // RESPONSE
    // =====================================

    return res.status(200).json({
      success: true,

      stats: {
        // BUSINESS
        totalBusinesses,
        activeBusinesses,
        pendingBusinesses,
        rejectedBusinesses,
        suspendedBusinesses,

        // OWNERS AND BRANCHES
        totalOwners,
        totalBranches,

        // SUBSCRIPTIONS
        totalSubscriptions,
        activeSubscriptions,
        expiredSubscriptions,
        pendingSubscriptions,

        // PAYMENTS
        totalPayments,
        paidPayments,
        pendingPayments,
        failedPayments,
        refundedPayments,

        // REVENUE
        totalRevenue,
      },

      recentPayments,

      recentActivity,
    });
  } catch (error) {
    console.error(
      "Admin dashboard statistics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
    });
  }
};
