
import User from "../models/User.js";
import Business from "../models/Business.js";

// ==========================================
// GET ALL OWNERS
// ==========================================

export const getAllOwners = async (req, res) => {
  try {
    const {
      search = "",
      status,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {
      role: "salon_owner",
    };

    if (
      status &&
      ["active", "inactive", "suspended"].includes(status)
    ) {
      query.status = status;
    }

    if (search.trim()) {
      query.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
        { phone: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const currentPage = Math.max(Number(page) || 1, 1);
    const pageLimit = Math.min(
      Math.max(Number(limit) || 10, 1),
      100
    );

    const skip = (currentPage - 1) * pageLimit;

    const [owners, total] = await Promise.all([
      User.find(query)
        .select("-password -tokenVersion")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit)
        .lean(),

      User.countDocuments(query),
    ]);

    const ownerIds = owners.map((owner) => owner._id);

    const businessCounts = await Business.aggregate([
      {
        $match: {
          owner: { $in: ownerIds },
        },
      },
      {
        $group: {
          _id: "$owner",
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map(
      businessCounts.map((item) => [
        String(item._id),
        item.count,
      ])
    );

    const result = owners.map((owner) => ({
      ...owner,
      businessCount:
        countMap.get(String(owner._id)) || 0,
    }));

    res.status(200).json({
      success: true,
      owners: result,
      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch owners",
      error: error.message,
    });
  }
};


// ==========================================
// CREATE OWNER
// ==========================================

export const createOwner = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const owner = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || "",
      password,
      role: "salon_owner",
      status: "active",
    });

    const ownerData = owner.toObject();

    delete ownerData.password;
    delete ownerData.tokenVersion;

    res.status(201).json({
      success: true,
      message: "Owner created successfully",
      owner: {
        ...ownerData,
        businessCount: 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create owner",
      error: error.message,
    });
  }
};


// ==========================================
// UPDATE OWNER
// ==========================================

export const updateOwner = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, password } = req.body;

    const owner = await User.findOne({
      _id: id,
      role: "salon_owner",
    }).select("+password");

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: "Owner not found",
      });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }

      owner.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();

      if (!normalizedEmail) {
        return res.status(400).json({
          success: false,
          message: "Email cannot be empty",
        });
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "This email is already in use",
        });
      }

      owner.email = normalizedEmail;
    }

    if (phone !== undefined) {
      owner.phone = phone.trim();
    }

    // Password reset invalidates all existing owner sessions.
    if (password !== undefined && password !== "") {
      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must contain at least 8 characters",
        });
      }

      owner.password = password;

      owner.tokenVersion =
        (owner.tokenVersion ?? 0) + 1;
    }

    await owner.save();

    const ownerData = owner.toObject();

    delete ownerData.password;
    delete ownerData.tokenVersion;

    res.status(200).json({
      success: true,
      message: "Owner updated successfully",
      owner: ownerData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update owner",
      error: error.message,
    });
  }
};


// ==========================================
// ACTIVATE / DEACTIVATE OWNER
// ==========================================

export const updateOwnerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["active", "inactive", "suspended"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner status",
      });
    }

    const owner = await User.findOne({
      _id: id,
      role: "salon_owner",
    });

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: "Owner not found",
      });
    }

    // Invalidate existing sessions when the owner is deactivated
    // or suspended.
    if (
      status !== "active" &&
      owner.status === "active"
    ) {
      owner.tokenVersion =
        (owner.tokenVersion ?? 0) + 1;
    }

    owner.status = status;

    await owner.save();

    const ownerData = owner.toObject();

    delete ownerData.password;
    delete ownerData.tokenVersion;

    res.status(200).json({
      success: true,
      message: "Owner status updated successfully",
      owner: ownerData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update owner status",
      error: error.message,
    });
  }
};


// ==========================================
// DELETE OWNER
// ==========================================

export const deleteOwner = async (req, res) => {
  try {
    const { id } = req.params;

    const owner = await User.findOne({
      _id: id,
      role: "salon_owner",
    });

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: "Owner not found",
      });
    }

    const businessCount = await Business.countDocuments({
      owner: owner._id,
    });

    if (businessCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete this owner because ${businessCount} business(es) are linked to this account. Reassign or remove those businesses first.`,
      });
    }

    await User.deleteOne({
      _id: owner._id,
    });

    res.status(200).json({
      success: true,
      message: "Owner deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete owner",
      error: error.message,
    });
  }
};
