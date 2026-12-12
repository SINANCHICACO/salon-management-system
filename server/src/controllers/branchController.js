import Branch from "../models/Branch.js";
import Employee from "../models/Employee.js";

const getEmployeeCount = async (businessId, branchName) => {
  return Employee.countDocuments({
    business: businessId,
    branch: branchName,
  });
};

// GET /api/branches
export const getBranches = async (req, res) => {
  try {
    const branches = await Branch.find({
      business: req.business._id,
    }).sort({ createdAt: -1 });

    const branchesWithEmployeeCount = await Promise.all(
      branches.map(async (branch) => {
        const employees = await getEmployeeCount(
          req.business._id,
          branch.name
        );

        return {
          ...branch.toObject(),
          employees,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: branchesWithEmployeeCount.length,
      branches: branchesWithEmployeeCount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch branches.",
      error: error.message,
    });
  }
};

// GET /api/branches/:id
export const getBranchById = async (req, res) => {
  try {
    const branch = await Branch.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!branch) {
      return res.status(404).json({
        success: false,
        message: "Branch not found.",
      });
    }

    const employees = await getEmployeeCount(
      req.business._id,
      branch.name
    );

    res.status(200).json({
      success: true,
      branch: {
        ...branch.toObject(),
        employees,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch branch.",
      error: error.message,
    });
  }
};

// POST /api/branches
export const createBranch = async (req, res) => {
  try {
    const {
      name,
      code,
      type,
      manager,
      phone,
      email,
      address,
      city,
      state,
      pinCode,
      openingTime,
      closingTime,
      workingDays,
    } = req.body;

    if (
      !name ||
      !code ||
      !manager ||
      !phone ||
      !email ||
      !address ||
      !city ||
      !state ||
      !pinCode ||
      !openingTime ||
      !closingTime ||
      !Array.isArray(workingDays) ||
      workingDays.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required branch details.",
      });
    }

    if (!/^\d{10}$/.test(String(phone))) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain exactly 10 digits.",
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(String(email))) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (!/^\d{6}$/.test(String(pinCode))) {
      return res.status(400).json({
        success: false,
        message: "PIN code must contain exactly 6 digits.",
      });
    }

    if (openingTime >= closingTime) {
      return res.status(400).json({
        success: false,
        message: "Closing time must be later than opening time.",
      });
    }

    const normalizedCode = String(code).trim().toUpperCase();
    const normalizedPhone = String(phone).trim();

    const existingBranch = await Branch.findOne({
      business: req.business._id,
      $or: [
        { code: normalizedCode },
        { phone: normalizedPhone },
      ],
    });

    if (existingBranch) {
      return res.status(409).json({
        success: false,
        message:
          existingBranch.code === normalizedCode
            ? "A branch with this code already exists."
            : "A branch with this phone number already exists.",
      });
    }

    const branch = await Branch.create({
      business: req.business._id,
      name: String(name).trim(),
      code: normalizedCode,
      type,
      manager: String(manager).trim(),
      phone: normalizedPhone,
      email: String(email).trim().toLowerCase(),
      address: String(address).trim(),
      city: String(city).trim(),
      state: String(state).trim(),
      pinCode: String(pinCode).trim(),
      openingTime,
      closingTime,
      workingDays,
      status: "Active",
      createdBy: req.user?._id,
    });

    res.status(201).json({
      success: true,
      message: "Branch created successfully.",
      branch: {
        ...branch.toObject(),
        employees: 0,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0];

      return res.status(409).json({
        success: false,
        message:
          duplicateField === "code"
            ? "A branch with this code already exists."
            : "A branch with this phone number already exists.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create branch.",
      error: error.message,
    });
  }
};

// PUT /api/branches/:id
export const updateBranch = async (req, res) => {
  try {
    const branch = await Branch.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!branch) {
      return res.status(404).json({
        success: false,
        message: "Branch not found.",
      });
    }

    const allowedFields = [
      "name",
      "code",
      "type",
      "manager",
      "phone",
      "email",
      "address",
      "city",
      "state",
      "pinCode",
      "openingTime",
      "closingTime",
      "workingDays",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.name !== undefined) {
      updates.name = String(updates.name).trim();

      if (!updates.name) {
        return res.status(400).json({
          success: false,
          message: "Branch name is required.",
        });
      }
    }

    if (updates.code !== undefined) {
      updates.code = String(updates.code).trim().toUpperCase();

      if (!updates.code) {
        return res.status(400).json({
          success: false,
          message: "Branch code is required.",
        });
      }
    }

    if (updates.phone !== undefined) {
      updates.phone = String(updates.phone).trim();

      if (!/^\d{10}$/.test(updates.phone)) {
        return res.status(400).json({
          success: false,
          message: "Phone number must contain exactly 10 digits.",
        });
      }
    }

    if (updates.email !== undefined) {
      updates.email = String(updates.email).trim().toLowerCase();

      if (!/^\S+@\S+\.\S+$/.test(updates.email)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address.",
        });
      }
    }

    if (updates.pinCode !== undefined) {
      updates.pinCode = String(updates.pinCode).trim();

      if (!/^\d{6}$/.test(updates.pinCode)) {
        return res.status(400).json({
          success: false,
          message: "PIN code must contain exactly 6 digits.",
        });
      }
    }

    if (updates.workingDays !== undefined) {
      if (
        !Array.isArray(updates.workingDays) ||
        updates.workingDays.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Select at least one working day.",
        });
      }
    }

    const nextOpeningTime = updates.openingTime ?? branch.openingTime;
    const nextClosingTime = updates.closingTime ?? branch.closingTime;

    if (nextOpeningTime >= nextClosingTime) {
      return res.status(400).json({
        success: false,
        message: "Closing time must be later than opening time.",
      });
    }

    const nextCode = updates.code ?? branch.code;
    const nextPhone = updates.phone ?? branch.phone;

    const duplicateBranch = await Branch.findOne({
      business: req.business._id,
      _id: { $ne: branch._id },
      $or: [
        { code: nextCode },
        { phone: nextPhone },
      ],
    });

    if (duplicateBranch) {
      return res.status(409).json({
        success: false,
        message:
          duplicateBranch.code === nextCode
            ? "A branch with this code already exists."
            : "A branch with this phone number already exists.",
      });
    }

    const oldName = branch.name;

    Object.assign(branch, updates);

    await branch.save();

    // Keep existing employees connected if the branch name changes.
    if (updates.name && updates.name !== oldName) {
      await Employee.updateMany(
        {
          business: req.business._id,
          branch: oldName,
        },
        {
          $set: { branch: updates.name },
        }
      );
    }

    const employees = await getEmployeeCount(
      req.business._id,
      branch.name
    );

    res.status(200).json({
      success: true,
      message: "Branch updated successfully.",
      branch: {
        ...branch.toObject(),
        employees,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0];

      return res.status(409).json({
        success: false,
        message:
          duplicateField === "code"
            ? "A branch with this code already exists."
            : "A branch with this phone number already exists.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update branch.",
      error: error.message,
    });
  }
};

// PATCH /api/branches/:id/status
export const updateBranchStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive.",
      });
    }

    const branch = await Branch.findOneAndUpdate(
      {
        _id: req.params.id,
        business: req.business._id,
      },
      {
        $set: { status },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!branch) {
      return res.status(404).json({
        success: false,
        message: "Branch not found.",
      });
    }

    const employees = await getEmployeeCount(
      req.business._id,
      branch.name
    );

    res.status(200).json({
      success: true,
      message: `Branch ${status.toLowerCase()} successfully.`,
      branch: {
        ...branch.toObject(),
        employees,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update branch status.",
      error: error.message,
    });
  }
};