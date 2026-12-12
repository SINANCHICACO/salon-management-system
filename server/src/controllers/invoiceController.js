
import mongoose from "mongoose";
import Invoice from "../models/Invoice.js";
import Customer from "../models/Customer.js";
import Service from "../models/Service.js";

// Generate invoice number
const generateInvoiceNumber = () => {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(100 + Math.random() * 900);

  return `INV-${timestamp}${random}`;
};

// Format invoice for frontend
const formatInvoice = (invoice) => ({
  id: invoice._id,
  _id: invoice._id,
  number: invoice.invoiceNumber,
  date: invoice.invoiceDate,
  customer: invoice.customer,
  customerName: invoice.customerName,
  customerPhone: invoice.customerPhone,
  items: invoice.items.map((item) => ({
    serviceId: item.service,
    name: item.serviceName,
    duration: item.duration,
    price: item.price,
    quantity: item.quantity,
    lineTotal: item.lineTotal,
  })),
  subtotal: invoice.subtotal,
  discount: invoice.discount,
  taxRate: invoice.taxRate,
  taxAmount: invoice.taxAmount,
  total: invoice.total,
  paymentMethod: invoice.paymentMethod,
  paymentStatus: invoice.paymentStatus,
  paidAmount: invoice.paidAmount,
  notes: invoice.notes,
});

// GET ALL INVOICES
export const getInvoices = async (req, res) => {
  try {
    const {
      search = "",
      startDate,
      endDate,
      paymentStatus,
    } = req.query;

    const filter = {
      business: req.business._id,
    };

    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }

    if (startDate || endDate) {
      filter.invoiceDate = {};

      if (startDate) {
        filter.invoiceDate.$gte = new Date(`${startDate}T00:00:00`);
      }

      if (endDate) {
        filter.invoiceDate.$lte = new Date(`${endDate}T23:59:59.999`);
      }
    }

    if (search.trim()) {
      filter.$or = [
        {
          invoiceNumber: {
            $regex: search.trim(),
            $options: "i",
          },
        },
        {
          customerName: {
            $regex: search.trim(),
            $options: "i",
          },
        },
        {
          customerPhone: {
            $regex: search.trim(),
            $options: "i",
          },
        },
      ];
    }

    const invoices = await Invoice.find(filter).sort({
      invoiceDate: -1,
      createdAt: -1,
    });

    const formattedInvoices = invoices.map(formatInvoice);

    const totalSales = invoices.reduce(
      (sum, invoice) => sum + invoice.total,
      0
    );

    const paidAmount = invoices.reduce(
      (sum, invoice) => sum + invoice.paidAmount,
      0
    );

    const today = new Date();

    const todayStart = new Date(today);
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date(today);
    todayEnd.setHours(23, 59, 59, 999);

    const todayInvoices = invoices.filter(
      (invoice) =>
        invoice.invoiceDate >= todayStart &&
        invoice.invoiceDate <= todayEnd
    );

    res.status(200).json({
      success: true,
      count: invoices.length,
      invoices: formattedInvoices,
      summary: {
        totalInvoices: invoices.length,
        totalSales,
        paidAmount,
        pendingAmount: Math.max(0, totalSales - paidAmount),
        todayBills: todayInvoices.length,
      },
    });
  } catch (error) {
    console.error("Get invoices error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch invoices.",
    });
  }
};

// GET SINGLE INVOICE
export const getInvoiceById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid invoice ID.",
      });
    }

    const invoice = await Invoice.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found.",
      });
    }

    res.status(200).json({
      success: true,
      invoice: formatInvoice(invoice),
    });
  } catch (error) {
    console.error("Get invoice error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch invoice.",
    });
  }
};

// CREATE INVOICE
export const createInvoice = async (req, res) => {
  let createdInvoice = null;

  try {
    const {
      customerId,
      items,
      discount = 0,
      discountType = "amount",
      taxRate = 0,
      paymentMethod = "Cash",
      paymentStatus = "Paid",
      notes = "",
    } = req.body;

    // Validate customer ID
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid customer.",
      });
    }

    // Validate invoice items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Add at least one service to the invoice.",
      });
    }

    // Find customer belonging to active business
    const customer = await Customer.findOne({
      _id: customerId,
      business: req.business._id,
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found in this business.",
      });
    }

    // Validate and prepare services using database prices
    const normalizedItems = [];

    for (const item of items) {
      const serviceId = item.serviceId || item.service;

      if (!mongoose.Types.ObjectId.isValid(serviceId)) {
        return res.status(400).json({
          success: false,
          message: "One of the selected services is invalid.",
        });
      }

      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99
      ) {
        return res.status(400).json({
          success: false,
          message: "Service quantity must be between 1 and 99.",
        });
      }

      const service = await Service.findOne({
        _id: serviceId,
        business: req.business._id,
        status: "Active",
      });

      if (!service) {
        return res.status(404).json({
          success: false,
          message: "A selected service was not found or is inactive.",
        });
      }

      const price = Number(service.price);
      const duration = Number(service.duration || 0);

      normalizedItems.push({
        service: service._id,
        serviceName: service.name,
        duration,
        price,
        quantity,
        lineTotal: Number((price * quantity).toFixed(2)),
      });
    }

    // Calculate subtotal
    const subtotal = Number(
      normalizedItems
        .reduce((sum, item) => sum + item.lineTotal, 0)
        .toFixed(2)
    );

    // Validate discount and tax
    const discountInput = Number(discount);
    const taxInput = Number(taxRate);

    if (
      !Number.isFinite(discountInput) ||
      discountInput < 0 ||
      !Number.isFinite(taxInput) ||
      taxInput < 0 ||
      taxInput > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount or tax value.",
      });
    }

    let discountAmount = 0;

    if (discountType === "percent") {
      discountAmount =
        subtotal * Math.min(100, discountInput) / 100;
    } else if (discountType === "amount") {
      discountAmount = Math.min(subtotal, discountInput);
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid discount type.",
      });
    }

    discountAmount = Number(discountAmount.toFixed(2));

    const taxableAmount = Math.max(
      0,
      subtotal - discountAmount
    );

    const taxAmount = Number(
      (taxableAmount * taxInput / 100).toFixed(2)
    );

    const total = Number(
      (taxableAmount + taxAmount).toFixed(2)
    );

    if (total <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invoice total must be greater than zero.",
      });
    }

    // Validate payment method
    const allowedPaymentMethods = [
      "Cash",
      "UPI",
      "Card",
      "Bank Transfer",
      "Other",
    ];

    if (!allowedPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    // Validate payment status
    if (!["Paid", "Pending", "Partial"].includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    // Current POS flow completes payment immediately.
    // Pending/Partial payment collection can be added separately.
    const paidAmount =
      paymentStatus === "Paid" ? total : 0;

    const invoiceDate = new Date();

    // Create invoice
    createdInvoice = await Invoice.create({
      business: req.business._id,
      invoiceNumber: generateInvoiceNumber(),
      customer: customer._id,
      customerName: customer.name,
      customerPhone: customer.phone || "",
      items: normalizedItems,
      subtotal,
      discount: discountAmount,
      taxRate: taxInput,
      taxAmount,
      total,
      paymentMethod,
      paymentStatus,
      paidAmount,
      invoiceDate,
      notes,
      createdBy: req.user._id,
    });

    // Update customer statistics
    // Uses the exact fields in Customer.js:
    // totalVisits, totalSpent, lastVisit
    const customerUpdate = await Customer.updateOne(
      {
        _id: customer._id,
        business: req.business._id,
      },
      {
        $inc: {
          totalVisits: 1,
          totalSpent: paidAmount,
        },
        $set: {
          lastVisit: invoiceDate,
        },
      }
    );

    // If customer update fails, remove the newly created invoice
    if (customerUpdate.matchedCount === 0) {
      await Invoice.deleteOne({
        _id: createdInvoice._id,
        business: req.business._id,
      });

      return res.status(404).json({
        success: false,
        message: "Customer could not be updated. Invoice was not completed.",
      });
    }

    res.status(201).json({
      success: true,
      message: "Invoice created and customer statistics updated successfully.",
      invoice: formatInvoice(createdInvoice),
    });
  } catch (error) {
    console.error("Create invoice error:", error);

    // Prevent an orphan invoice if customer update or later processing fails
    if (createdInvoice?._id) {
      try {
        await Invoice.deleteOne({
          _id: createdInvoice._id,
          business: req.business._id,
        });
      } catch (rollbackError) {
        console.error(
          "Invoice cleanup error:",
          rollbackError.message
        );
      }
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Invoice number conflict. Please try again.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create invoice.",
    });
  }
};

// GET INVOICE SALES SUMMARY
export const getInvoiceSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filter = {
      business: req.business._id,
    };

    if (startDate || endDate) {
      filter.invoiceDate = {};

      if (startDate) {
        filter.invoiceDate.$gte = new Date(
          `${startDate}T00:00:00`
        );
      }

      if (endDate) {
        filter.invoiceDate.$lte = new Date(
          `${endDate}T23:59:59.999`
        );
      }
    }

    const invoices = await Invoice.find(filter);

    const totalSales = invoices.reduce(
      (sum, invoice) => sum + invoice.total,
      0
    );

    const totalPaid = invoices.reduce(
      (sum, invoice) => sum + invoice.paidAmount,
      0
    );

    const totalPending = Math.max(
      0,
      totalSales - totalPaid
    );

    res.status(200).json({
      success: true,
      summary: {
        totalInvoices: invoices.length,
        totalSales,
        totalPaid,
        totalPending,
      },
    });
  } catch (error) {
    console.error("Invoice summary error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to calculate invoice summary.",
    });
  }
};
