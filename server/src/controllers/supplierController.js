
import mongoose from "mongoose";
import Supplier from "../models/Supplier.js";

// ==========================================
// GET ALL SUPPLIERS
// ==========================================

export const getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find({
      business: req.business._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: suppliers.length,
      suppliers,
    });
  } catch (error) {
    console.error("Get suppliers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch suppliers.",
    });
  }
};

// ==========================================
// GET SINGLE SUPPLIER
// ==========================================

export const getSupplierById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid supplier ID.",
      });
    }

    const supplier = await Supplier.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    return res.status(200).json({
      success: true,
      supplier,
    });
  } catch (error) {
    console.error("Get supplier error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch supplier.",
    });
  }
};

// ==========================================
// CREATE SUPPLIER
// ==========================================

export const createSupplier = async (req, res) => {
  try {
    const {
      name,
      contactPerson,
      phone,
      email,
      address,
      gstNumber,
      status,
    } = req.body;

    const cleanName = name?.trim();
    const cleanPhone = phone?.trim();

    if (!cleanName || !cleanPhone) {
      return res.status(400).json({
        success: false,
        message: "Supplier name and phone number are required.",
      });
    }

    if (!/^\d{10}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit mobile number.",
      });
    }

    if (status && !["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid supplier status.",
      });
    }

    const existingSupplier = await Supplier.findOne({
      business: req.business._id,
      phone: cleanPhone,
    });

    if (existingSupplier) {
      return res.status(409).json({
        success: false,
        message: "A supplier with this phone number already exists.",
      });
    }

    const supplier = await Supplier.create({
      business: req.business._id,
      name: cleanName,
      contactPerson: contactPerson?.trim() || "",
      phone: cleanPhone,
      email: email?.trim() || "",
      address: address?.trim() || "",
      gstNumber: gstNumber?.trim() || "",
      status: status || "Active",
    });

    return res.status(201).json({
      success: true,
      message: "Supplier created successfully.",
      supplier,
    });
  } catch (error) {
    console.error("Create supplier error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A supplier with this phone number already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create supplier.",
    });
  }
};

// ==========================================
// UPDATE SUPPLIER
// ==========================================

export const updateSupplier = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid supplier ID.",
      });
    }

    const supplier = await Supplier.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    const {
      name,
      contactPerson,
      phone,
      email,
      address,
      gstNumber,
      status,
    } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Supplier name is required.",
        });
      }

      supplier.name = name.trim();
    }

    if (phone !== undefined) {
      const cleanPhone = phone.trim();

      if (!/^\d{10}$/.test(cleanPhone)) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid 10-digit mobile number.",
        });
      }

      const duplicate = await Supplier.findOne({
        business: req.business._id,
        phone: cleanPhone,
        _id: { $ne: supplier._id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "A supplier with this phone number already exists.",
        });
      }

      supplier.phone = cleanPhone;
    }

    if (contactPerson !== undefined) {
      supplier.contactPerson = contactPerson.trim();
    }

    if (email !== undefined) {
      supplier.email = email.trim().toLowerCase();
    }

    if (address !== undefined) {
      supplier.address = address.trim();
    }

    if (gstNumber !== undefined) {
      supplier.gstNumber = gstNumber.trim().toUpperCase();
    }

    if (status !== undefined) {
      if (!["Active", "Inactive"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid supplier status.",
        });
      }

      supplier.status = status;
    }

    await supplier.save();

    return res.status(200).json({
      success: true,
      message: "Supplier updated successfully.",
      supplier,
    });
  } catch (error) {
    console.error("Update supplier error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A supplier with this phone number already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update supplier.",
    });
  }
};

// ==========================================
// TOGGLE SUPPLIER STATUS
// ==========================================

export const toggleSupplierStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid supplier ID.",
      });
    }

    const supplier = await Supplier.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found.",
      });
    }

    supplier.status =
      supplier.status === "Active" ? "Inactive" : "Active";

    await supplier.save();

    return res.status(200).json({
      success: true,
      message: `Supplier ${supplier.status.toLowerCase()} successfully.`,
      supplier,
    });
  } catch (error) {
    console.error("Toggle supplier status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update supplier status.",
    });
  }
};
