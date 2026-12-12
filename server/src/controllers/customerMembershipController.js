
import Customer from "../models/Customer.js";
import MembershipPlan from "../models/MembershipPlan.js";
import CustomerMembership from "../models/CustomerMembership.js";

// --------------------------------------------------
// HELPER: CALCULATE EXPIRY DATE
// --------------------------------------------------

const calculateExpiryDate = (startDate, duration, durationUnit) => {
  const expiryDate = new Date(startDate);

  if (durationUnit === "Days") {
    expiryDate.setDate(expiryDate.getDate() + duration);
  } else if (durationUnit === "Months") {
    expiryDate.setMonth(expiryDate.getMonth() + duration);
  } else if (durationUnit === "Years") {
    expiryDate.setFullYear(expiryDate.getFullYear() + duration);
  }

  return expiryDate;
};

// --------------------------------------------------
// GET ALL CUSTOMER MEMBERSHIPS
// GET /api/customer-memberships
// --------------------------------------------------

export const getCustomerMemberships = async (req, res) => {
  try {
    const { search, status, paymentStatus } = req.query;

    const filter = {
      business: req.business._id,
    };

    if (status && status !== "All") {
      filter.status = status;
    }

    if (paymentStatus && paymentStatus !== "All") {
      filter.paymentStatus = paymentStatus;
    }

    const memberships = await CustomerMembership.find(filter)
      .populate("customerId", "name phone email")
      .populate("planId", "name duration durationUnit discount")
      .sort({ createdAt: -1 });

    let results = memberships;

    if (search?.trim()) {
      const term = search.trim().toLowerCase();

      results = memberships.filter((membership) => {
        const customer = membership.customerId;

        return (
          customer?.name?.toLowerCase().includes(term) ||
          customer?.phone?.toLowerCase().includes(term) ||
          membership.planId?.name?.toLowerCase().includes(term)
        );
      });
    }

    res.status(200).json({
      success: true,
      count: results.length,
      memberships: results,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch customer memberships.",
      error: error.message,
    });
  }
};

// --------------------------------------------------
// GET SINGLE CUSTOMER MEMBERSHIP
// GET /api/customer-memberships/:id
// --------------------------------------------------

export const getCustomerMembershipById = async (req, res) => {
  try {
    const membership = await CustomerMembership.findOne({
      _id: req.params.id,
      business: req.business._id,
    })
      .populate("customerId", "name phone email")
      .populate("planId", "name duration durationUnit discount");

    if (!membership) {
      return res.status(404).json({
        message: "Customer membership not found.",
      });
    }

    res.status(200).json({
      success: true,
      membership,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch customer membership.",
      error: error.message,
    });
  }
};

// --------------------------------------------------
// CREATE CUSTOMER MEMBERSHIP
// POST /api/customer-memberships
// --------------------------------------------------

export const createCustomerMembership = async (req, res) => {
  try {
    const { customerId, planId, startDate, paymentStatus } = req.body;

    if (!customerId || !planId) {
      return res.status(400).json({
        message: "Customer and membership plan are required.",
      });
    }

    // Verify customer belongs to this business.
    const customer = await Customer.findOne({
      _id: customerId,
      business: req.business._id,
    });

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found in this business.",
      });
    }

    // Only active plans can be purchased.
    const plan = await MembershipPlan.findOne({
      _id: planId,
      business: req.business._id,
      status: "Active",
    });

    if (!plan) {
      return res.status(404).json({
        message: "Active membership plan not found.",
      });
    }

    const allowedPaymentStatuses = ["Paid", "Pending", "Partial"];

    const finalPaymentStatus = paymentStatus || "Paid";

    if (!allowedPaymentStatuses.includes(finalPaymentStatus)) {
      return res.status(400).json({
        message: "Invalid payment status.",
      });
    }

    const membershipStartDate = startDate
      ? new Date(startDate)
      : new Date();

    if (Number.isNaN(membershipStartDate.getTime())) {
      return res.status(400).json({
        message: "Invalid membership start date.",
      });
    }

    const expiryDate = calculateExpiryDate(
      membershipStartDate,
      plan.duration,
      plan.durationUnit
    );

    const membership = await CustomerMembership.create({
      business: req.business._id,
      customerId: customer._id,
      planId: plan._id,
      price: plan.price,
      startDate: membershipStartDate,
      expiryDate,
      status: "Active",
      paymentStatus: finalPaymentStatus,
      createdBy: req.user._id,
    });

    const populatedMembership = await CustomerMembership.findById(
      membership._id
    )
      .populate("customerId", "name phone email")
      .populate("planId", "name duration durationUnit discount");

    res.status(201).json({
      success: true,
      message: "Customer membership created successfully.",
      membership: populatedMembership,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to create customer membership.",
      error: error.message,
    });
  }
};

// --------------------------------------------------
// UPDATE MEMBERSHIP STATUS
// PATCH /api/customer-memberships/:id/status
// --------------------------------------------------

export const updateCustomerMembershipStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["Active", "Expired", "Cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid membership status.",
      });
    }

    const membership = await CustomerMembership.findOneAndUpdate(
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
    )
      .populate("customerId", "name phone email")
      .populate("planId", "name duration durationUnit discount");

    if (!membership) {
      return res.status(404).json({
        message: "Customer membership not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Membership status updated successfully.",
      membership,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update membership status.",
      error: error.message,
    });
  }
};

// --------------------------------------------------
// UPDATE MEMBERSHIP PAYMENT STATUS
// PATCH /api/customer-memberships/:id/payment
// --------------------------------------------------

export const updateMembershipPaymentStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    const allowedStatuses = ["Paid", "Pending", "Partial"];

    if (!allowedStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        message: "Invalid payment status.",
      });
    }

    const membership = await CustomerMembership.findOneAndUpdate(
      {
        _id: req.params.id,
        business: req.business._id,
      },
      {
        $set: { paymentStatus },
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("customerId", "name phone email")
      .populate("planId", "name duration durationUnit discount");

    if (!membership) {
      return res.status(404).json({
        message: "Customer membership not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Membership payment status updated successfully.",
      membership,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update payment status.",
      error: error.message,
    });
  }
};
