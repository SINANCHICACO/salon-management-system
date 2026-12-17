
import mongoose from "mongoose";
import Invoice from "../models/Invoice.js";
import Customer from "../models/Customer.js";
import Service from "../models/Service.js";
import Appointment from "../models/Appointment.js";

// ==========================================
// GENERATE INVOICE NUMBER
// ==========================================

const generateInvoiceNumber = () => {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(100 + Math.random() * 900);

  return `INV-${timestamp}${random}`;
};

// ==========================================
// FORMAT INVOICE FOR FRONTEND
// ==========================================

const formatInvoice = (invoice) => ({
  id: invoice._id,
  _id: invoice._id,
  number: invoice.invoiceNumber,
  date: invoice.invoiceDate,

  customer: invoice.customer,
  customerName: invoice.customerName,
  customerPhone: invoice.customerPhone,

  appointment: invoice.appointment || null,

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

// ==========================================
// GET ALL INVOICES
// ==========================================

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

    return res.status(200).json({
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

    return res.status(500).json({
      success: false,
      message: "Failed to fetch invoices.",
    });
  }
};

// ==========================================
// GET SINGLE INVOICE
// ==========================================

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

    return res.status(200).json({
      success: true,
      invoice: formatInvoice(invoice),
    });
  } catch (error) {
    console.error("Get invoice error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch invoice.",
    });
  }
};

// ==========================================
// GET APPOINTMENTS AVAILABLE FOR BILLING
// ==========================================

export const getBillableAppointments = async (req, res) => {
  try {
    if (!req.business?._id) {
      return res.status(400).json({
        success: false,
        message: "Active business not found.",
      });
    }

    const businessId = req.business._id;

    // Find appointments that already have invoices.
    const billedAppointmentIds = await Invoice.distinct(
      "appointment",
      {
        business: businessId,
        appointment: { $ne: null },
      }
    );

    // Get unbilled walk-in and online appointments.
    const appointments = await Appointment.find({
      business: businessId,

      _id: {
        $nin: billedAppointmentIds,
      },

      status: {
        $nin: ["Cancelled", "No Show"],
      },

      $or: [
        { source: "Online" },
        { bookingType: "Walk-in" },
      ],
    })
      .select(
        "customer phone customerId service serviceId employee employeeId date time duration amount bookingType source status"
      )
      .sort({
        date: -1,
        time: -1,
      })
      .lean();

    return res.status(200).json({
      success: true,
      count: appointments.length,

      appointments: appointments.map((item) => ({
        ...item,
        id: String(item._id),
      })),
    });
  } catch (error) {
    console.error("Billable appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load appointments for billing.",
    });
  }
};

// ==========================================
// FIND OR CREATE CUSTOMER FROM APPOINTMENT
// ==========================================

const findOrCreateAppointmentCustomer = async ({
  appointment,
  businessId,
}) => {
  // Reuse an already-linked customer.
  if (appointment.customerId) {
    const existingCustomer = await Customer.findOne({
      _id: appointment.customerId,
      business: businessId,
    });

    if (existingCustomer) {
      return existingCustomer;
    }
  }

  const phone = String(appointment.phone || "").trim();

  if (!phone) {
    throw new Error(
      "Appointment does not have a customer phone number."
    );
  }

  // Look for an existing customer with this phone number.
  let customer = await Customer.findOne({
    business: businessId,
    phone,
  });

  if (customer) {
    return customer;
  }

  // Create a customer if no matching customer exists.
  customer = await Customer.create({
    business: businessId,
    name: String(appointment.customer || "Walk-in Customer").trim(),
    phone,
  });

  return customer;
};

// ==========================================
// CREATE INVOICE
// ==========================================

export const createInvoice = async (req, res) => {
  let createdInvoice = null;

  try {
    const {
      customerId,
      appointmentId,
      items,
      discount = 0,
      discountType = "amount",
      taxRate = 0,
      paymentMethod = "Cash",
      paymentStatus = "Paid",
      notes = "",
    } = req.body;

    const businessId = req.business._id;

    // Validate invoice items.
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Add at least one service to the invoice.",
      });
    }

    let customer = null;
    let appointment = null;

    // ======================================
    // APPOINTMENT-BASED BILLING
    // ======================================

    if (appointmentId) {
      if (!mongoose.Types.ObjectId.isValid(appointmentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid appointment selected.",
        });
      }

      appointment = await Appointment.findOne({
        _id: appointmentId,
        business: businessId,

        status: {
          $nin: ["Cancelled", "No Show"],
        },

        $or: [
          { source: "Online" },
          { bookingType: "Walk-in" },
        ],
      });

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found or unavailable for billing.",
        });
      }

      // Prevent duplicate billing.
      const existingInvoice = await Invoice.findOne({
        business: businessId,
        appointment: appointment._id,
      }).select("_id");

      if (existingInvoice) {
        return res.status(409).json({
          success: false,
          message: "This appointment has already been billed.",
        });
      }

      // Find or create the customer.
      customer = await findOrCreateAppointmentCustomer({
        appointment,
        businessId,
      });

      // Save the customer link on the appointment.
      if (
        !appointment.customerId ||
        String(appointment.customerId) !== String(customer._id)
      ) {
        appointment.customerId = customer._id;
        await appointment.save();
      }
    } else {
      // ====================================
      // EXISTING CUSTOMER BILLING
      // ====================================

      if (!mongoose.Types.ObjectId.isValid(customerId)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid customer.",
        });
      }

      customer = await Customer.findOne({
        _id: customerId,
        business: businessId,
      });

      if (!customer) {
        return res.status(404).json({
          success: false,
          message: "Customer not found in this business.",
        });
      }
    }

    // ======================================
    // VALIDATE AND PREPARE SERVICES
    // ======================================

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
        business: businessId,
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
        lineTotal: Number(
          (price * quantity).toFixed(2)
        ),
      });
    }

    // ======================================
    // CALCULATE SUBTOTAL
    // ======================================

    const subtotal = Number(
      normalizedItems
        .reduce((sum, item) => sum + item.lineTotal, 0)
        .toFixed(2)
    );

    // ======================================
    // VALIDATE DISCOUNT AND TAX
    // ======================================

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
      if (discountInput > 100) {
        return res.status(400).json({
          success: false,
          message: "Discount percentage cannot exceed 100%.",
        });
      }

      discountAmount =
        (subtotal * discountInput) / 100;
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

    // ======================================
    // VALIDATE PAYMENT
    // ======================================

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

    if (!["Paid", "Pending", "Partial"].includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    const paidAmount =
      paymentStatus === "Paid" ? total : 0;

    const invoiceDate = new Date();

    // ======================================
    // CREATE INVOICE
    // ======================================

    createdInvoice = await Invoice.create({
      business: businessId,

      invoiceNumber: generateInvoiceNumber(),

      customer: customer._id,

      appointment: appointment?._id || null,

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

    // ======================================
    // UPDATE CUSTOMER STATISTICS
    // ======================================

    const customerUpdate = await Customer.updateOne(
      {
        _id: customer._id,
        business: businessId,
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

    if (customerUpdate.matchedCount === 0) {
      await Invoice.deleteOne({
        _id: createdInvoice._id,
        business: businessId,
      });

      return res.status(404).json({
        success: false,
        message: "Customer could not be updated. Invoice was not completed.",
      });
    }

    // ======================================
    // SUCCESS
    // ======================================

    return res.status(201).json({
      success: true,
      message: "Invoice created successfully.",
      invoice: formatInvoice(createdInvoice),
    });

  } catch (error) {
    console.error("Create invoice error:", error);

    // Remove incomplete invoice if a later operation failed.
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
      if (error.keyPattern?.appointment) {
        return res.status(409).json({
          success: false,
          message: "This appointment has already been billed.",
        });
      }

      return res.status(409).json({
        success: false,
        message: "Invoice number conflict. Please try again.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors)
          .map((item) => item.message)
          .join(" "),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create invoice.",
    });
  }
};

// ==========================================
// GET INVOICE SALES SUMMARY
// ==========================================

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

    return res.status(200).json({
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

    return res.status(500).json({
      success: false,
      message: "Failed to calculate invoice summary.",
    });
  }
};
