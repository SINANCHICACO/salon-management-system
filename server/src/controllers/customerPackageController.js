
import Customer from "../models/Customer.js";
import ServicePackagePlan from "../models/ServicePackagePlan.js";
import CustomerPackage from "../models/CustomerPackage.js";

// --------------------------------------------------
// GET ALL CUSTOMER PACKAGES
// GET /api/customer-packages
// --------------------------------------------------

export const getCustomerPackages = async (req, res) => {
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

    const packages = await CustomerPackage.find(filter)
      .populate("customerId", "name phone email")
      .populate("planId", "name service visits validity")
      .sort({ createdAt: -1 });

    let results = packages;

    if (search?.trim()) {
      const term = search.trim().toLowerCase();

      results = packages.filter((item) => {
        const customer = item.customerId;

        return (
          customer?.name?.toLowerCase().includes(term) ||
          customer?.phone?.toLowerCase().includes(term) ||
          item.packageName?.toLowerCase().includes(term) ||
          item.service?.toLowerCase().includes(term)
        );
      });
    }

    res.status(200).json({
      success: true,
      count: results.length,
      packages: results,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch customer packages.",
      error: error.message,
    });
  }
};

// --------------------------------------------------
// GET SINGLE CUSTOMER PACKAGE
// GET /api/customer-packages/:id
// --------------------------------------------------

export const getCustomerPackageById = async (req, res) => {
  try {
    const customerPackage = await CustomerPackage.findOne({
      _id: req.params.id,
      business: req.business._id,
    })
      .populate("customerId", "name phone email")
      .populate("planId", "name service visits validity");

    if (!customerPackage) {
      return res.status(404).json({
        message: "Customer package not found.",
      });
    }

    res.status(200).json({
      success: true,
      package: customerPackage,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch customer package.",
      error: error.message,
    });
  }
};

// --------------------------------------------------
// CREATE CUSTOMER PACKAGE
// POST /api/customer-packages
// --------------------------------------------------

export const createCustomerPackage = async (req, res) => {
  try {
    const {
      customerId,
      planId,
      purchaseDate,
      paymentStatus,
    } = req.body;

    if (!customerId || !planId) {
      return res.status(400).json({
        message: "Customer and package plan are required.",
      });
    }

    // Verify customer belongs to the active business.
    const customer = await Customer.findOne({
      _id: customerId,
      business: req.business._id,
    });

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found in this business.",
      });
    }

    // Only active package plans can be purchased.
    const plan = await ServicePackagePlan.findOne({
      _id: planId,
      business: req.business._id,
      status: "Active",
    });

    if (!plan) {
      return res.status(404).json({
        message: "Active service package plan not found.",
      });
    }

    const allowedPaymentStatuses = ["Paid", "Pending", "Partial"];
    const finalPaymentStatus = paymentStatus || "Paid";

    if (!allowedPaymentStatuses.includes(finalPaymentStatus)) {
      return res.status(400).json({
        message: "Invalid payment status.",
      });
    }

    const finalPurchaseDate = purchaseDate
      ? new Date(purchaseDate)
      : new Date();

    if (Number.isNaN(finalPurchaseDate.getTime())) {
      return res.status(400).json({
        message: "Invalid purchase date.",
      });
    }

    // Calculate expiry using the package plan's validity in days.
    const expiryDate = new Date(finalPurchaseDate);
    expiryDate.setDate(expiryDate.getDate() + plan.validity);

    const customerPackage = await CustomerPackage.create({
      business: req.business._id,
      customerId: customer._id,
      planId: plan._id,

      packageName: plan.name,
      service: plan.service,

      price: plan.price,

      totalVisits: plan.visits,
      usedVisits: 0,
      remainingVisits: plan.visits,

      purchaseDate: finalPurchaseDate,
      expiryDate,

      status: "Active",
      paymentStatus: finalPaymentStatus,

      createdBy: req.user._id,
    });

    const populatedPackage = await CustomerPackage.findById(
      customerPackage._id
    )
      .populate("customerId", "name phone email")
      .populate("planId", "name service visits validity");

    res.status(201).json({
      success: true,
      message: "Customer package purchased successfully.",
      package: populatedPackage,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to create customer package.",
      error: error.message,
    });
  }
};

// --------------------------------------------------
// USE ONE PACKAGE VISIT
// PATCH /api/customer-packages/:id/use
// --------------------------------------------------

export const useCustomerPackageVisit = async (req, res) => {
  try {
    const now = new Date();

    // Atomic update prevents two simultaneous requests from
    // deducting the same final visit.
    const customerPackage = await CustomerPackage.findOneAndUpdate(
      {
        _id: req.params.id,
        business: req.business._id,
        status: "Active",
        remainingVisits: { $gt: 0 },
        expiryDate: { $gte: now },
      },
      {
        $inc: {
          usedVisits: 1,
          remainingVisits: -1,
        },
      },
      {
        new: true,
      }
    )
      .populate("customerId", "name phone email")
      .populate("planId", "name service visits validity");

    if (!customerPackage) {
      const existingPackage = await CustomerPackage.findOne({
        _id: req.params.id,
        business: req.business._id,
      });

      if (!existingPackage) {
        return res.status(404).json({
          message: "Customer package not found.",
        });
      }

      if (existingPackage.status !== "Active") {
        return res.status(400).json({
          message: "This package is not active.",
        });
      }

      if (existingPackage.expiryDate < now) {
        return res.status(400).json({
          message: "This package has expired.",
        });
      }

      if (existingPackage.remainingVisits <= 0) {
        return res.status(400).json({
          message: "No remaining visits in this package.",
        });
      }

      return res.status(400).json({
        message: "Unable to use this package visit.",
      });
    }

    // Mark the package completed when all visits are used.
    if (customerPackage.remainingVisits === 0) {
      customerPackage.status = "Completed";
      await customerPackage.save();
    }

    res.status(200).json({
      success: true,
      message: "Package visit used successfully.",
      package: customerPackage,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to use package visit.",
      error: error.message,
    });
  }
};

// --------------------------------------------------
// UPDATE CUSTOMER PACKAGE STATUS
// PATCH /api/customer-packages/:id/status
// --------------------------------------------------

export const updateCustomerPackageStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Active",
      "Completed",
      "Expired",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid package status.",
      });
    }

    const customerPackage = await CustomerPackage.findOneAndUpdate(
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
      .populate("planId", "name service visits validity");

    if (!customerPackage) {
      return res.status(404).json({
        message: "Customer package not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Package status updated successfully.",
      package: customerPackage,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update package status.",
      error: error.message,
    });
  }
};

// --------------------------------------------------
// UPDATE PACKAGE PAYMENT STATUS
// PATCH /api/customer-packages/:id/payment
// --------------------------------------------------

export const updateCustomerPackagePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    const allowedStatuses = ["Paid", "Pending", "Partial"];

    if (!allowedStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        message: "Invalid payment status.",
      });
    }

    const customerPackage = await CustomerPackage.findOneAndUpdate(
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
      .populate("planId", "name service visits validity");

    if (!customerPackage) {
      return res.status(404).json({
        message: "Customer package not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Package payment status updated successfully.",
      package: customerPackage,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update package payment status.",
      error: error.message,
    });
  }
};
