
import mongoose from "mongoose";
import Inventory from "../models/Inventory.js";

// GET: Fetch all inventory products for the active business
export const getInventory = async (req, res) => {
  try {
    const products = await Inventory.find({
      business: req.business._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory",
      error: error.message,
    });
  }
};

// GET: Fetch one inventory product
export const getInventoryById = async (req, res) => {
  try {
    const product = await Inventory.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Inventory product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory product",
      error: error.message,
    });
  }
};

// POST: Create an inventory product
export const createInventory = async (req, res) => {
  try {
    const {
      name,
      sku,
      barcode,
      category,
      brand,
      unit,
      costPrice,
      sellingPrice,
      quantity,
      minimumStock,
      status,
    } = req.body;

    if (
      !name?.trim() ||
      !sku?.trim() ||
      !category?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, SKU and category are required",
      });
    }

    const numericFields = {
      costPrice,
      sellingPrice,
      quantity,
      minimumStock,
    };

    for (const [field, value] of Object.entries(numericFields)) {
      if (
        value !== undefined &&
        (!Number.isFinite(Number(value)) || Number(value) < 0)
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a valid non-negative number`,
        });
      }
    }

    const existingSKU = await Inventory.findOne({
      business: req.business._id,
      sku: sku.trim().toUpperCase(),
    });

    if (existingSKU) {
      return res.status(409).json({
        success: false,
        message: "This SKU already exists in your inventory",
      });
    }

    if (barcode?.trim()) {
      const existingBarcode = await Inventory.findOne({
        business: req.business._id,
        barcode: barcode.trim(),
      });

      if (existingBarcode) {
        return res.status(409).json({
          success: false,
          message: "This barcode already exists in your inventory",
        });
      }
    }

    const product = await Inventory.create({
      business: req.business._id,
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      barcode: barcode?.trim() || "",
      category: category.trim(),
      brand: brand?.trim() || "",
      unit: unit || "Piece",
      costPrice: Number(costPrice),
      sellingPrice: Number(sellingPrice),
      quantity: Number(quantity ?? 0),
      minimumStock: Number(minimumStock ?? 0),
      status: status || "Active",
    });

    res.status(201).json({
      success: true,
      message: "Inventory product created successfully",
      product,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "SKU or barcode already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create inventory product",
      error: error.message,
    });
  }
};

// PUT: Update an inventory product
export const updateInventory = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "sku",
      "barcode",
      "category",
      "brand",
      "unit",
      "costPrice",
      "sellingPrice",
      "minimumStock",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      updates.name !== undefined &&
      !updates.name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Product name cannot be empty",
      });
    }

    if (
      updates.sku !== undefined &&
      !updates.sku.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "SKU cannot be empty",
      });
    }

    if (updates.sku) {
      updates.sku = updates.sku.trim().toUpperCase();
    }

    if (updates.name) updates.name = updates.name.trim();
    if (updates.category) updates.category = updates.category.trim();
    if (updates.barcode !== undefined) {
      updates.barcode = updates.barcode.trim();
    }
    if (updates.brand !== undefined) {
      updates.brand = updates.brand.trim();
    }

    for (const field of [
      "costPrice",
      "sellingPrice",
      "minimumStock",
    ]) {
      if (
        updates[field] !== undefined &&
        (!Number.isFinite(Number(updates[field])) ||
          Number(updates[field]) < 0)
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a valid non-negative number`,
        });
      }

      if (updates[field] !== undefined) {
        updates[field] = Number(updates[field]);
      }
    }

    if (updates.status !== undefined &&
        !["Active", "Inactive"].includes(updates.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory status",
      });
    }

    if (updates.unit !== undefined && !updates.unit.trim()) {
      return res.status(400).json({
        success: false,
        message: "Unit cannot be empty",
      });
    }

    const product = await Inventory.findOneAndUpdate(
      {
        _id: req.params.id,
        business: req.business._id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Inventory product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Inventory product updated successfully",
      product,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "SKU or barcode already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update inventory product",
      error: error.message,
    });
  }
};

// PATCH: Adjust stock quantity
export const adjustInventoryStock = async (req, res) => {
  try {
    const { type, quantity, reason } = req.body;

    if (!["Stock In", "Stock Out"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be Stock In or Stock Out",
      });
    }

    const adjustment = Number(quantity);

    if (!Number.isInteger(adjustment) || adjustment <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number",
      });
    }

    const filter = {
      _id: req.params.id,
      business: req.business._id,
    };

    const update =
      type === "Stock In"
        ? { $inc: { quantity: adjustment } }
        : {
            $inc: { quantity: -adjustment },
          };

    if (type === "Stock Out") {
      filter.quantity = { $gte: adjustment };
    }

    const product = await Inventory.findOneAndUpdate(
      filter,
      update,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      const existingProduct = await Inventory.findOne({
        _id: req.params.id,
        business: req.business._id,
      });

      if (!existingProduct) {
        return res.status(404).json({
          success: false,
          message: "Inventory product not found",
        });
      }

      return res.status(400).json({
        success: false,
        message: "Insufficient stock for this adjustment",
      });
    }

    res.status(200).json({
      success: true,
      message: `${type} recorded successfully`,
      reason: reason?.trim() || "",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to adjust inventory stock",
      error: error.message,
    });
  }
};

// DELETE: Delete an inventory product
export const deleteInventory = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory product ID",
      });
    }

    const product = await Inventory.findOneAndDelete({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Inventory product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Inventory product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete inventory product",
      error: error.message,
    });
  }
};
