
import mongoose from "mongoose";
import Inventory from "../models/Inventory.js";
import StockMovement from "../models/StockMovement.js";

// ==========================================
// GET ALL INVENTORY PRODUCTS
// ==========================================
export const getInventory = async (req, res) => {
  try {
    const products = await Inventory.find({
      business: req.business._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch inventory",
      error: error.message,
    });
  }
};

// ==========================================
// GET SINGLE INVENTORY PRODUCT
// ==========================================
export const getInventoryById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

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

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch inventory product",
      error: error.message,
    });
  }
};

// ==========================================
// CREATE INVENTORY PRODUCT
// ==========================================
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

    if (!name?.trim() || !sku?.trim() || !category?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, SKU and category are required",
      });
    }

    const numericFields = {
      costPrice,
      sellingPrice,
      quantity: quantity ?? 0,
      minimumStock: minimumStock ?? 0,
    };

    for (const [field, value] of Object.entries(numericFields)) {
      if (
        value === "" ||
        !Number.isFinite(Number(value)) ||
        Number(value) < 0
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a valid non-negative number`,
        });
      }
    }

    if (
      !Number.isInteger(Number(quantity ?? 0)) ||
      !Number.isInteger(Number(minimumStock ?? 0))
    ) {
      return res.status(400).json({
        success: false,
        message: "Stock quantities must be whole numbers",
      });
    }

    const normalizedSKU = sku.trim().toUpperCase();
    const normalizedBarcode = barcode?.trim() || "";

    const existingSKU = await Inventory.findOne({
      business: req.business._id,
      sku: normalizedSKU,
    });

    if (existingSKU) {
      return res.status(409).json({
        success: false,
        message: "This SKU already exists in your inventory",
      });
    }

    if (normalizedBarcode) {
      const existingBarcode = await Inventory.findOne({
        business: req.business._id,
        barcode: normalizedBarcode,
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
      sku: normalizedSKU,
      barcode: normalizedBarcode,
      category: category.trim(),
      brand: brand?.trim() || "",
      unit: unit || "Piece",
      costPrice: Number(costPrice),
      sellingPrice: Number(sellingPrice),
      quantity: Number(quantity ?? 0),
      minimumStock: Number(minimumStock ?? 0),
      status: status || "Active",
    });

    return res.status(201).json({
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

    return res.status(500).json({
      success: false,
      message: "Failed to create inventory product",
      error: error.message,
    });
  }
};

// ==========================================
// UPDATE INVENTORY PRODUCT
// ==========================================
export const updateInventory = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const allowedFields = [
      "name",
      "sku",
      "barcode",
      "category",
      "brand",
      "unit",
      "costPrice",
      "sellingPrice",
      "quantity",
      "minimumStock",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    if (updates.name !== undefined) {
      if (!updates.name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Product name cannot be empty",
        });
      }
      updates.name = updates.name.trim();
    }

    if (updates.sku !== undefined) {
      if (!updates.sku.trim()) {
        return res.status(400).json({
          success: false,
          message: "SKU cannot be empty",
        });
      }
      updates.sku = updates.sku.trim().toUpperCase();
    }

    if (updates.category !== undefined) {
      if (!updates.category.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category cannot be empty",
        });
      }
      updates.category = updates.category.trim();
    }

    if (updates.barcode !== undefined) {
      updates.barcode = updates.barcode.trim();
    }

    if (updates.brand !== undefined) {
      updates.brand = updates.brand.trim();
    }

    if (updates.unit !== undefined) {
      if (!updates.unit.trim()) {
        return res.status(400).json({
          success: false,
          message: "Unit cannot be empty",
        });
      }
      updates.unit = updates.unit.trim();
    }

    for (const field of [
      "costPrice",
      "sellingPrice",
      "quantity",
      "minimumStock",
    ]) {
      if (updates[field] !== undefined) {
        const value = Number(updates[field]);

        if (
          updates[field] === "" ||
          !Number.isFinite(value) ||
          value < 0
        ) {
          return res.status(400).json({
            success: false,
            message: `${field} must be a valid non-negative number`,
          });
        }

        updates[field] = value;
      }
    }

    if (
      updates.quantity !== undefined &&
      !Number.isInteger(updates.quantity)
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a whole number",
      });
    }

    if (
      updates.minimumStock !== undefined &&
      !Number.isInteger(updates.minimumStock)
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum stock must be a whole number",
      });
    }

    if (
      updates.status !== undefined &&
      !["Active", "Inactive"].includes(updates.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory status",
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

    return res.status(200).json({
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

    return res.status(500).json({
      success: false,
      message: "Failed to update inventory product",
      error: error.message,
    });
  }
};

// ==========================================
// ADJUST INVENTORY STOCK
// STOCK IN / STOCK OUT
// ==========================================
export const adjustInventoryStock = async (req, res) => {
  const session = await mongoose.startSession();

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

    if (reason !== undefined && typeof reason !== "string") {
      return res.status(400).json({
        success: false,
        message: "Reason must be text",
      });
    }

    let updatedProduct;
    let movement;

    await session.withTransaction(async () => {
      const filter = {
        _id: req.params.id,
        business: req.business._id,
      };

      if (type === "Stock Out") {
        filter.quantity = { $gte: adjustment };
      }

      const update =
        type === "Stock In"
          ? { $inc: { quantity: adjustment } }
          : { $inc: { quantity: -adjustment } };

      updatedProduct = await Inventory.findOneAndUpdate(
        filter,
        update,
        {
          new: true,
          runValidators: true,
          session,
        }
      );

      if (!updatedProduct) {
        const existingProduct = await Inventory.findOne({
          _id: req.params.id,
          business: req.business._id,
        }).session(session);

        if (!existingProduct) {
          const error = new Error("Inventory product not found");
          error.statusCode = 404;
          throw error;
        }

        const error = new Error(
          "Insufficient stock for this adjustment"
        );
        error.statusCode = 400;
        throw error;
      }

      const previousQuantity =
        type === "Stock In"
          ? updatedProduct.quantity - adjustment
          : updatedProduct.quantity + adjustment;

      const movementRecords = await StockMovement.create(
        [
          {
            business: req.business._id,
            product: updatedProduct._id,
            type,
            quantity: adjustment,
            previousQuantity,
            newQuantity: updatedProduct.quantity,
            reason: reason?.trim() || "",
            performedBy: req.user?._id || null,
          },
        ],
        { session }
      );

      movement = movementRecords[0];
    });

    return res.status(200).json({
      success: true,
      message: `${type} recorded successfully`,
      product: updatedProduct,
      movement,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Inventory stock adjustment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to adjust inventory stock",
      error: error.message,
    });
  } finally {
    await session.endSession();
  }
};

// ==========================================
// DELETE INVENTORY PRODUCT
// ==========================================
export const deleteInventory = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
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

    return res.status(200).json({
      success: true,
      message: "Inventory product deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete inventory product",
      error: error.message,
    });
  }
};
