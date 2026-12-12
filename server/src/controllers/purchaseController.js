
import mongoose from "mongoose";
import Purchase from "../models/Purchase.js";
import Supplier from "../models/Supplier.js";
import Inventory from "../models/Inventory.js";
import StockMovement from "../models/StockMovement.js";

// ==========================================
// HELPERS
// ==========================================

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const getPurchaseData = (purchase) => {
  const data = purchase.toObject();

  return {
    ...data,

    // Frontend compatibility
    id: data.invoiceNumber || `PO-${String(data._id).slice(-7)}`,
    supplierId: data.supplier?._id || data.supplier,
    date: data.purchaseDate
      ? new Date(data.purchaseDate).toISOString().slice(0, 10)
      : "",
    expectedDate: data.expectedDate
      ? new Date(data.expectedDate).toISOString().slice(0, 10)
      : "",

    status: data.purchaseStatus,

    items: data.items.map((item) => ({
      ...item,
      productId: item.product?._id || item.product,
      unitCost: item.costPrice,
      total: item.quantity * item.costPrice,
    })),

    paymentStatus:
      data.paymentStatus === "Partial"
        ? "Partially Paid"
        : data.paymentStatus,

    balanceDue: Math.max(0, data.totalAmount - data.paidAmount),
  };
};

const calculatePaymentStatus = (paidAmount, totalAmount) => {
  if (paidAmount <= 0) return "Unpaid";
  if (paidAmount >= totalAmount) return "Paid";
  return "Partial";
};

// ==========================================
// GET ALL PURCHASES
// ==========================================

export const getPurchases = async (req, res) => {
  try {
    const purchases = await Purchase.find({
      business: req.business._id,
    })
      .populate("supplier", "name phone email address gstNumber status")
      .populate("createdBy", "name email")
      .sort({ purchaseDate: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: purchases.length,
      purchases: purchases.map(getPurchaseData),
    });
  } catch (error) {
    console.error("Get purchases error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch purchases.",
    });
  }
};

// ==========================================
// GET SINGLE PURCHASE
// ==========================================

export const getPurchaseById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid purchase ID.",
      });
    }

    const purchase = await Purchase.findOne({
      _id: req.params.id,
      business: req.business._id,
    })
      .populate("supplier", "name phone email address gstNumber")
      .populate("createdBy", "name email");

    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase not found.",
      });
    }

    return res.status(200).json({
      success: true,
      purchase: getPurchaseData(purchase),
    });
  } catch (error) {
    console.error("Get purchase error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch purchase.",
    });
  }
};

// ==========================================
// CREATE PURCHASE ORDER
// ==========================================

export const createPurchase = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      supplier,
      supplierId,
      invoiceNumber,
      purchaseDate,
      date,
      expectedDate,
      items,
      discount = 0,
      tax = 0,
      notes = "",
    } = req.body;

    const selectedSupplier = supplier || supplierId;

    if (!selectedSupplier || !isValidObjectId(selectedSupplier)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid supplier.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Add at least one product.",
      });
    }

    const numericDiscount = Number(discount);
    const numericTax = Number(tax);

    if (
      !Number.isFinite(numericDiscount) ||
      !Number.isFinite(numericTax) ||
      numericDiscount < 0 ||
      numericTax < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Discount and tax must be valid non-negative numbers.",
      });
    }

    if (invoiceNumber?.trim()) {
      const duplicateInvoice = await Purchase.findOne({
        business: req.business._id,
        invoiceNumber: invoiceNumber.trim(),
      });

      if (duplicateInvoice) {
        return res.status(409).json({
          success: false,
          message: "This invoice number already exists.",
        });
      }
    }

    let createdPurchase;

    await session.withTransaction(async () => {
      const supplierRecord = await Supplier.findOne({
        _id: selectedSupplier,
        business: req.business._id,
      }).session(session);

      if (!supplierRecord) {
        throw new Error("Supplier not found in this business.");
      }

      if (supplierRecord.status !== "Active") {
        throw new Error("This supplier is inactive.");
      }

      const normalizedItems = [];
      let subtotal = 0;

      for (const item of items) {
        const productId = item.product || item.productId;

        if (!isValidObjectId(productId)) {
          throw new Error("Invalid product selected.");
        }

        const quantity = Number(item.quantity);
        const costPrice = Number(
          item.costPrice !== undefined
            ? item.costPrice
            : item.unitCost
        );

        if (!Number.isInteger(quantity) || quantity < 1) {
          throw new Error("Product quantity must be a positive whole number.");
        }

        if (!Number.isFinite(costPrice) || costPrice < 0) {
          throw new Error("Enter a valid product cost price.");
        }

        const product = await Inventory.findOne({
          _id: productId,
          business: req.business._id,
        }).session(session);

        if (!product) {
          throw new Error("One or more products were not found.");
        }

        const itemTotal = quantity * costPrice;
        subtotal += itemTotal;

        normalizedItems.push({
          product: product._id,
          productName: product.name,
          sku: product.sku || "",
          quantity,
          costPrice,
          total: itemTotal,
        });
      }

      const totalAmount = Math.max(
        0,
        subtotal - numericDiscount + numericTax
      );

      const purchase = new Purchase({
        business: req.business._id,
        supplier: supplierRecord._id,
        supplierName: supplierRecord.name,
        supplierPhone: supplierRecord.phone,
        supplierEmail: supplierRecord.email,
        invoiceNumber: invoiceNumber?.trim() || "",
        purchaseDate: purchaseDate || date || new Date(),
        expectedDate: expectedDate || null,
        items: normalizedItems,
        subtotal,
        discount: numericDiscount,
        tax: numericTax,
        totalAmount,
        paidAmount: 0,
        paymentStatus: "Unpaid",
        purchaseStatus: "Ordered",
        notes,
        createdBy: req.user?._id || null,
      });

      await purchase.save({ session });

      createdPurchase = purchase;
    });

    const populatedPurchase = await Purchase.findById(createdPurchase._id)
      .populate("supplier", "name phone email address gstNumber")
      .populate("createdBy", "name email");

    return res.status(201).json({
      success: true,
      message: "Purchase order created successfully.",
      purchase: getPurchaseData(populatedPurchase),
    });
  } catch (error) {
    console.error("Create purchase error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This invoice number already exists.",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create purchase.",
    });
  } finally {
    await session.endSession();
  }
};

// ==========================================
// RECEIVE PURCHASE / UPDATE INVENTORY
// ==========================================

export const receivePurchase = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid purchase ID.",
      });
    }

    let updatedPurchase;

    await session.withTransaction(async () => {
      const purchase = await Purchase.findOne({
        _id: req.params.id,
        business: req.business._id,
      }).session(session);

      if (!purchase) {
        throw new Error("Purchase not found.");
      }

      if (purchase.purchaseStatus === "Received") {
        throw new Error("This purchase has already been received.");
      }

      if (purchase.purchaseStatus === "Cancelled") {
        throw new Error("A cancelled purchase cannot be received.");
      }

      for (const item of purchase.items) {
        const product = await Inventory.findOne({
          _id: item.product,
          business: req.business._id,
        }).session(session);

        if (!product) {
          throw new Error(
            `Inventory product "${item.productName}" was not found.`
          );
        }

        const previousQuantity = product.quantity;
        const newQuantity = previousQuantity + item.quantity;

        product.quantity = newQuantity;

        // Update the inventory cost price to the latest purchase cost.
        product.costPrice = item.costPrice;

        await product.save({ session });

        await StockMovement.create(
          [
            {
              business: req.business._id,
              product: product._id,
              type: "Stock In",
              quantity: item.quantity,
              previousQuantity,
              newQuantity,
              reason: `Purchase received - ${
                purchase.invoiceNumber || purchase._id
              }`,
              performedBy: req.user?._id || null,
            },
          ],
          { session }
        );
      }

      purchase.purchaseStatus = "Received";
      purchase.receivedAt = new Date();

      await purchase.save({ session });

      updatedPurchase = purchase;
    });

    const populatedPurchase = await Purchase.findById(updatedPurchase._id)
      .populate("supplier", "name phone email address gstNumber")
      .populate("createdBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Purchase received and inventory updated successfully.",
      purchase: getPurchaseData(populatedPurchase),
    });
  } catch (error) {
    console.error("Receive purchase error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Failed to receive purchase.",
    });
  } finally {
    await session.endSession();
  }
};

// ==========================================
// RECORD SUPPLIER PAYMENT
// ==========================================

export const recordPurchasePayment = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid purchase ID.",
      });
    }

    const amount = Number(req.body.amount);
    const notes = req.body.notes || "";

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid payment amount greater than zero.",
      });
    }

    const purchase = await Purchase.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase not found.",
      });
    }

    if (purchase.purchaseStatus === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Payments cannot be recorded for a cancelled purchase.",
      });
    }

    const balanceDue = purchase.totalAmount - purchase.paidAmount;

    if (amount > balanceDue) {
      return res.status(400).json({
        success: false,
        message: `Payment cannot exceed the remaining balance of ${balanceDue}.`,
      });
    }

    purchase.payments.push({
      amount,
      paymentDate: new Date(),
      notes,
      recordedBy: req.user?._id || null,
    });

    purchase.paidAmount += amount;

    purchase.paymentStatus = calculatePaymentStatus(
      purchase.paidAmount,
      purchase.totalAmount
    );

    await purchase.save();

    const populatedPurchase = await Purchase.findById(purchase._id)
      .populate("supplier", "name phone email address gstNumber")
      .populate("createdBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Supplier payment recorded successfully.",
      purchase: getPurchaseData(populatedPurchase),
    });
  } catch (error) {
    console.error("Record purchase payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to record supplier payment.",
    });
  }
};
