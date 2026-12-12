
import mongoose from "mongoose";
import Customer from "../models/Customer.js";

// Convert MongoDB customer data into the format used by the frontend.
const formatCustomer = (customer) => {
  const data = customer.toObject
    ? customer.toObject()
    : customer;

  return {
    ...data,
    id: data._id?.toString(),
    birthday: data.dateOfBirth
      ? new Date(data.dateOfBirth).toISOString().slice(0, 10)
      : "",
    city: data.city || "",
    visits: data.totalVisits || 0,
    spent: data.totalSpent || 0,
    gender: data.gender || "Not specified",
  };
};

// GET ALL CUSTOMERS
export const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find({
      business: req.business._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      customers: customers.map(formatCustomer),
    });
  } catch (error) {
    console.error("Get customers error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve customers.",
    });
  }
};

// CREATE CUSTOMER
export const createCustomer = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      gender,
      birthday,
      city,
      notes,
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required.",
      });
    }

    if (!/^[0-9]{10}$/.test(phone || "")) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number.",
      });
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address.",
      });
    }

    const customer = await Customer.create({
      business: req.business._id,
      name: name.trim(),
      phone: phone.trim(),
      email: email?.trim() || "",
      gender:
        gender === "Not specified"
          ? ""
          : gender || "",
      dateOfBirth: birthday || null,
      city: city?.trim() || "",
      notes: notes?.trim() || "",
      totalVisits: 0,
      totalSpent: 0,
      status: "Active",
    });

    return res.status(201).json({
      success: true,
      message: "Customer created successfully.",
      customer: formatCustomer(customer),
    });
  } catch (error) {
    console.error("Create customer error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A customer with this phone number already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create customer.",
    });
  }
};

// UPDATE CUSTOMER
export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const {
      name,
      phone,
      email,
      gender,
      birthday,
      city,
      notes,
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required.",
      });
    }

    if (!/^[0-9]{10}$/.test(phone || "")) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number.",
      });
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address.",
      });
    }

    const customer = await Customer.findOneAndUpdate(
      {
        _id: id,
        business: req.business._id,
      },
      {
        $set: {
          name: name.trim(),
          phone: phone.trim(),
          email: email?.trim() || "",
          gender:
            gender === "Not specified"
              ? ""
              : gender || "",
          dateOfBirth: birthday || null,
          city: city?.trim() || "",
          notes: notes?.trim() || "",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer updated successfully.",
      customer: formatCustomer(customer),
    });
  } catch (error) {
    console.error("Update customer error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A customer with this phone number already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update customer.",
    });
  }
};

// UPDATE CUSTOMER STATUS
export const updateCustomerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer status.",
      });
    }

    const customer = await Customer.findOneAndUpdate(
      {
        _id: id,
        business: req.business._id,
      },
      { $set: { status } },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer status updated successfully.",
      customer: formatCustomer(customer),
    });
  } catch (error) {
    console.error("Update customer status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update customer status.",
    });
  }
};


// DELETE CUSTOMER
export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate customer ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    // Delete only from the currently selected business
    const customer = await Customer.findOneAndDelete({
      _id: id,
      business: req.business._id,
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer deleted successfully.",
    });
  } catch (error) {
    console.error("Delete customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete customer.",
    });
  }
};