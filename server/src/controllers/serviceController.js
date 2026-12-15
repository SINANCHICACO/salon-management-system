import fs from "fs";
import mongoose from "mongoose";
import Service from "../models/Service.js";

// Format service data for the frontend
const formatService = (service) => ({
  id: service._id,
  _id: service._id,
  name: service.name,
  category: service.category,
  duration: service.duration,
  price: service.price,
  description: service.description,
  status: service.status,
  createdAt: service.createdAt,
  updatedAt: service.updatedAt,
  image: service.image || "",
});

// Get all services for the selected business
export const getServices = async (req, res) => {
  try {
    const services = await Service.find({
      business: req.business._id,
    }).sort({ category: 1, name: 1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      services: services.map(formatService),
    });
  } catch (error) {
    console.error("Get services error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch services.",
    });
  }
};

// Create a new service
export const createService = async (req, res) => {
  try {
    const {
      name,
      category,
      duration,
      price,
      description,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Service name is required.",
      });
    }

    if (!category || !category.trim()) {
      return res.status(400).json({
        success: false,
        message: "Service category is required.",
      });
    }

    const parsedDuration = Number(duration);
    const parsedPrice = Number(price);

    if (
      duration === undefined ||
      duration === null ||
      duration === "" ||
      !Number.isInteger(parsedDuration) ||
      parsedDuration < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid service duration.",
      });
    }

    if (
      price === undefined ||
      price === null ||
      price === "" ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid service price.",
      });
    }

    const service = await Service.create({
      business: req.business._id,
      name: name.trim(),
      category: category.trim(),
      duration: parsedDuration,
      price: parsedPrice,
      description: description?.trim() || "",
      status: "Active",
    });

    return res.status(201).json({
      success: true,
      message: "Service created successfully.",
      service: formatService(service),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A service with this name already exists.",
      });
    }

    console.error("Create service error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create service.",
    });
  }
};

// Update an existing service
export const updateService = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const {
      name,
      category,
      duration,
      price,
      description,
    } = req.body;

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Service name cannot be empty.",
      });
    }

    if (category !== undefined && !category.trim()) {
      return res.status(400).json({
        success: false,
        message: "Service category cannot be empty.",
      });
    }

    const updateData = {};

    if (name !== undefined) updateData.name = name.trim();
    if (category !== undefined) updateData.category = category.trim();

    if (duration !== undefined) {
      const parsedDuration = Number(duration);

      if (
        duration === "" ||
        !Number.isInteger(parsedDuration) ||
        parsedDuration < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid service duration.",
        });
      }

      updateData.duration = parsedDuration;
    }

    if (price !== undefined) {
      const parsedPrice = Number(price);

      if (
        price === "" ||
        !Number.isFinite(parsedPrice) ||
        parsedPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid service price.",
        });
      }

      updateData.price = parsedPrice;
    }

    if (description !== undefined) {
      updateData.description = description.trim();
    }

    const service = await Service.findOneAndUpdate(
      {
        _id: id,
        business: req.business._id,
      },
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service updated successfully.",
      service: formatService(service),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A service with this name already exists.",
      });
    }

    console.error("Update service error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update service.",
    });
  }
};

// Activate or deactivate a service
export const updateServiceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive.",
      });
    }

    const service = await Service.findOneAndUpdate(
      {
        _id: id,
        business: req.business._id,
      },
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Service ${status.toLowerCase()} successfully.`,
      service: formatService(service),
    });
  } catch (error) {
    console.error("Update service status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update service status.",
    });
  }
};

// Upload or replace a service image
export const uploadServiceImage = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      if (req.file?.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image to upload.",
      });
    }

    const service = await Service.findOne({
      _id: id,
      business: req.business._id,
    });

    if (!service) {
      fs.unlinkSync(req.file.path);

      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    const imagePath =
      `/uploads/businesses/${req.business._id}/${req.file.filename}`;

    service.image = imagePath;
    await service.save();

    return res.status(200).json({
      success: true,
      message: "Service image uploaded successfully.",
      image: imagePath,
      service: formatService(service),
    });
  } catch (error) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    console.error("Service image upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload service image.",
    });
  }
};