
import mongoose from "mongoose";
import Offer from "../models/Offer.js";

// ========================================
// GET ALL OFFERS
// GET /api/offers
// ========================================

export const getOffers = async (req, res) => {
  try {
    const {
      search = "",
      status,
      type,
      customerType,
    } = req.query;

    const filter = {
      business: req.business._id,
    };

    if (status && status !== "All") {
      filter.status = status;
    }

    if (type && type !== "All") {
      filter.type = type;
    }

    if (customerType && customerType !== "All") {
      filter.customerType = customerType;
    }

    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { code: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const offers = await Offer.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    const now = new Date();

    const formattedOffers = offers.map((offer) => {
      let validity = "Upcoming";

      if (offer.status === "Inactive") {
        validity = "Inactive";
      } else if (
        new Date(offer.startDate) <= now &&
        new Date(offer.endDate) >= now
      ) {
        validity = "Active";
      } else if (new Date(offer.endDate) < now) {
        validity = "Expired";
      }

      return {
        ...offer,
        validity,
        remainingUses:
          offer.usageLimit > 0
            ? Math.max(
                offer.usageLimit - offer.usageCount,
                0
              )
            : null,
      };
    });

    res.status(200).json({
      success: true,
      count: formattedOffers.length,
      offers: formattedOffers,
    });
  } catch (error) {
    console.error("Get offers error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch offers.",
    });
  }
};

// ========================================
// GET SINGLE OFFER
// GET /api/offers/:id
// ========================================

export const getOfferById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID.",
      });
    }

    const offer = await Offer.findOne({
      _id: id,
      business: req.business._id,
    });

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found.",
      });
    }

    res.status(200).json({
      success: true,
      offer,
    });
  } catch (error) {
    console.error("Get offer error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch offer.",
    });
  }
};

// ========================================
// CREATE OFFER
// POST /api/offers
// ========================================

export const createOffer = async (req, res) => {
  try {
    const {
      name,
      code,
      type,
      discount,
      minPurchase,
      maxDiscount,
      startDate,
      endDate,
      usageLimit,
      customerType,
      description,
      status,
    } = req.body;

    if (
      !name?.trim() ||
      !code?.trim() ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, code, start date and end date are required.",
      });
    }

    const normalizedCode = code.trim().toUpperCase();

    const existingOffer = await Offer.findOne({
      business: req.business._id,
      code: normalizedCode,
    });

    if (existingOffer) {
      return res.status(409).json({
        success: false,
        message: "This promo code already exists.",
      });
    }

    const offer = await Offer.create({
      business: req.business._id,
      name: name.trim(),
      code: normalizedCode,
      type,
      discount: Number(discount),
      minPurchase: Number(minPurchase) || 0,
      maxDiscount: Number(maxDiscount) || 0,
      startDate,
      endDate,
      usageLimit: Number(usageLimit) || 0,
      customerType: customerType || "All Customers",
      description: description || "",
      status: status || "Active",
      createdBy: req.user?._id || null,
    });

    res.status(201).json({
      success: true,
      message: "Offer created successfully.",
      offer,
    });
  } catch (error) {
    console.error("Create offer error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This promo code already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Unable to create offer.",
    });
  }
};

// ========================================
// UPDATE OFFER
// PUT /api/offers/:id
// ========================================

export const updateOffer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID.",
      });
    }

    const offer = await Offer.findOne({
      _id: id,
      business: req.business._id,
    });

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found.",
      });
    }

    const allowedFields = [
      "name",
      "code",
      "type",
      "discount",
      "minPurchase",
      "maxDiscount",
      "startDate",
      "endDate",
      "usageLimit",
      "customerType",
      "description",
      "status",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        offer[field] = req.body[field];
      }
    }

    if (offer.code) {
      offer.code = offer.code.trim().toUpperCase();
    }

    // Do not allow the usage limit below already-used count.
    if (offer.usageLimit > 0 && offer.usageLimit < offer.usageCount) {
      return res.status(400).json({
        success: false,
        message: "Usage limit cannot be less than the number of redemptions.",
      });
    }

    await offer.save();

    res.status(200).json({
      success: true,
      message: "Offer updated successfully.",
      offer,
    });
  } catch (error) {
    console.error("Update offer error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This promo code already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Unable to update offer.",
    });
  }
};

// ========================================
// UPDATE OFFER STATUS
// PATCH /api/offers/:id/status
// ========================================

export const updateOfferStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID.",
      });
    }

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive.",
      });
    }

    const offer = await Offer.findOneAndUpdate(
      {
        _id: id,
        business: req.business._id,
      },
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: `Offer ${status.toLowerCase()} successfully.`,
      offer,
    });
  } catch (error) {
    console.error("Update offer status error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update offer status.",
    });
  }
};

// ========================================
// DELETE OFFER
// DELETE /api/offers/:id
// ========================================

export const deleteOffer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID.",
      });
    }

    const offer = await Offer.findOneAndDelete({
      _id: id,
      business: req.business._id,
    });

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Offer deleted successfully.",
    });
  } catch (error) {
    console.error("Delete offer error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete offer.",
    });
  }
};
