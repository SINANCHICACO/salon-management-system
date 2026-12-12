
import mongoose from "mongoose";
import StockMovement from "../models/StockMovement.js";

// ==========================================
// GET STOCK MOVEMENT HISTORY
// ==========================================
export const getStockMovements = async (req, res) => {
  try {
    const {
      productId,
      type,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(100, Math.max(1, Number(limit) || 20));

    const filter = {
      business: req.business._id,
    };

    // Filter by product
    if (productId) {
      if (!mongoose.isValidObjectId(productId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID",
        });
      }

      filter.product = productId;
    }

    // Filter by movement type
    if (type) {
      if (!["Stock In", "Stock Out"].includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid stock movement type",
        });
      }

      filter.type = type;
    }

    // Filter by date range
    if (startDate || endDate) {
      filter.createdAt = {};

      if (startDate) {
        const start = new Date(startDate);

        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date",
          });
        }

        start.setHours(0, 0, 0, 0);
        filter.createdAt.$gte = start;
      }

      if (endDate) {
        const end = new Date(endDate);

        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date",
          });
        }

        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }

      if (
        startDate &&
        endDate &&
        filter.createdAt.$gte > filter.createdAt.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "Start date cannot be after end date",
        });
      }
    }

    const skip = (currentPage - 1) * pageLimit;

    const [movements, total] = await Promise.all([
      StockMovement.find(filter)
        .populate("product", "name sku category unit")
        .populate("performedBy", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit)
        .lean(),

      StockMovement.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: movements.length,
      total,
      currentPage,
      totalPages: Math.ceil(total / pageLimit),
      movements,
    });
  } catch (error) {
    console.error("Stock movement history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch stock movement history",
      error: error.message,
    });
  }
};

// ==========================================
// GET HISTORY FOR ONE PRODUCT
// ==========================================
export const getProductStockMovements = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const productExists = await mongoose.model("Inventory").exists({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!productExists) {
      return res.status(404).json({
        success: false,
        message: "Inventory product not found",
      });
    }

    const movements = await StockMovement.find({
      business: req.business._id,
      product: req.params.id,
    })
      .populate("product", "name sku category unit")
      .populate("performedBy", "name email")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: movements.length,
      movements,
    });
  } catch (error) {
    console.error("Product stock history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product stock history",
      error: error.message,
    });
  }
};
