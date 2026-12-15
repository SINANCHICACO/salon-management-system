
import Business from "../models/Business.js";
import User from "../models/User.js";
import createNotification from "../utils/createNotification.js";

// Convert business name into a URL-friendly slug
const createSlug = (name) => {
  return String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// Find the earliest registered business belonging to an owner
const getMainBusiness = async (ownerId) => {
  return Business.findOne({
    owner: ownerId,
  }).sort({
    createdAt: 1,
    _id: 1,
  });
};

// REGISTER A NEW BUSINESS
export const registerBusiness = async (req, res) => {
  try {
    const {
      name,
      businessType,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      slugSuffix,
    } = req.body;

    if (!name?.trim() || !businessType) {
      return res.status(400).json({
        success: false,
        message: "Business name and business type are required.",
      });
    }

    const allowedTypes = [
      "Beauty Salon",
      "Hair Salon",
      "Spa",
      "Barbershop",
      "Nail Salon",
      "Unisex Salon",
      "Other",
    ];

    if (!allowedTypes.includes(businessType)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid business type.",
      });
    }

    const baseSlug = createSlug(name) || "business";

    // Check whether the automatically generated slug is already used
    const existingBusiness = await Business.findOne({
      slug: baseSlug,
    }).select("_id");

    let finalSlug = baseSlug;
    let customized = false;
    let finalSuffix = "";

    // If the base slug is already taken, request a suffix
    if (existingBusiness) {
      if (slugSuffix === undefined || slugSuffix === "") {
        return res.status(409).json({
          success: false,
          requiresSuffix: true,
          baseSlug,
          message:
            "This website address is already taken. Please add a unique suffix of up to 6 letters.",
        });
      }

      // Validate suffix: 1 to 6 English letters only
      if (
        typeof slugSuffix !== "string" ||
        !/^[a-zA-Z]{1,6}$/.test(slugSuffix.trim())
      ) {
        return res.status(400).json({
          success: false,
          requiresSuffix: true,
          message: "Your suffix must contain 1 to 6 letters only.",
        });
      }

      finalSuffix = slugSuffix.trim().toLowerCase();
      finalSlug = `${baseSlug}-${finalSuffix}`;

      const duplicateFinalSlug = await Business.exists({
        slug: finalSlug,
      });

      if (duplicateFinalSlug) {
        return res.status(409).json({
          success: false,
          requiresSuffix: true,
          suffixTaken: true,
          baseSlug,
          message:
            "This website address is also taken. Please try another suffix.",
        });
      }

      customized = true;
    } else if (slugSuffix !== undefined && slugSuffix !== "") {
      return res.status(400).json({
        success: false,
        message:
          "A suffix is only required when the generated website address is already taken.",
      });
    }

    // Create the business
    const business = await Business.create({
      owner: req.user._id,
      name: name.trim(),
      slug: finalSlug,
      slugCustomized: customized,
      slugSuffix: finalSuffix,
      businessType,
      email: email?.trim().toLowerCase() || "",
      phone: phone?.trim() || "",
      address: address?.trim() || "",
      city: city?.trim() || "",
      state: state?.trim() || "",
      pincode: pincode?.trim() || "",
      status: "pending",
      ownerDashboardDismissed: false,
    });

    // Find the earliest registered business
    const mainBusiness = await getMainBusiness(req.user._id);

    // Notify all active super admins
    const superAdmins = await User.find({
      role: "super_admin",
      status: "active",
    }).select("_id");

    if (superAdmins.length > 0) {
      await Promise.all(
        superAdmins.map((admin) =>
          createNotification({
            recipient: admin._id,
            business: business._id,
            type: "business_submitted",
            title: "New Business Registration",
            message: `${business.name} has submitted a new business registration request and is waiting for approval.`,
            actionUrl: "",
            metadata: {
              businessName: business.name,
              businessType: business.businessType,
              ownerId: req.user._id,
              status: business.status,
            },
          })
        )
      );
    }

    return res.status(201).json({
      success: true,
      message:
        "Business registration request submitted successfully. Waiting for Super Admin approval.",
      business: {
        id: business._id,
        name: business.name,
        slug: business.slug,
        slugCustomized: business.slugCustomized,
        slugSuffix: business.slugSuffix,
        businessType: business.businessType,
        status: business.status,
        city: business.city,
        createdAt: business.createdAt,
        isMainBusiness:
          mainBusiness?._id.toString() === business._id.toString(),
        ownerDashboardDismissed: business.ownerDashboardDismissed,
      },
    });
  } catch (error) {
    // Handle duplicate slug race conditions
    if (error.code === 11000 && error.keyPattern?.slug) {
      return res.status(409).json({
        success: false,
        requiresSuffix: true,
        message:
          "This website address was just taken. Please choose a suffix of up to 6 letters.",
      });
    }

    console.error("Business registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit business registration request.",
    });
  }
};

// GET ALL BUSINESSES BELONGING TO THE LOGGED-IN OWNER
export const getMyBusinesses = async (req, res) => {
  try {
    const ownerId = req.user._id;

    const [businesses, mainBusiness] = await Promise.all([
      Business.find({
        owner: ownerId,
      })
        .select("-__v")
        .sort({ createdAt: 1, _id: 1 })
        .lean(),

      getMainBusiness(ownerId),
    ]);

    const mainBusinessId = mainBusiness?._id.toString();

    const formattedBusinesses = businesses.map((business) => ({
      ...business,
      isMainBusiness:
        business._id.toString() === mainBusinessId,
    }));

    return res.status(200).json({
      success: true,
      count: formattedBusinesses.length,
      mainBusinessId: mainBusinessId || null,
      businesses: formattedBusinesses,
    });
  } catch (error) {
    console.error("Fetch businesses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your businesses.",
    });
  }
};

// UPDATE BUSINESS NAME
// Changing the name must NOT change the permanent website slug.
export const updateBusinessName = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid business name.",
      });
    }

    const business = await Business.findOneAndUpdate(
      {
        _id: id,
        owner: req.user._id,
      },
      {
        $set: {
          name: name.trim(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!business) {
      return res.status(404).json({
        success: false,
        message:
          "Business not found or you do not have permission to edit it.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Business name updated successfully.",
      business: {
        id: business._id,
        name: business.name,
        slug: business.slug,
        slugCustomized: business.slugCustomized,
        businessType: business.businessType,
        status: business.status,
      },
    });
  } catch (error) {
    console.error("Update business name error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update business name.",
    });
  }
};

// DISMISS A BUSINESS CARD FROM OWNER DASHBOARD
export const dismissBusinessCard = async (req, res) => {
  try {
    const { id } = req.params;

    const business = await Business.findOneAndUpdate(
      {
        _id: id,
        owner: req.user._id,
        status: "pending",
      },
      {
        $set: {
          ownerDashboardDismissed: true,
        },
      },
      {
        returnDocument: "after",
      }
    );

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Pending business not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Business card dismissed successfully.",
      businessId: business._id,
    });
  } catch (error) {
    console.error("Dismiss business card error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to dismiss business card.",
    });
  }
};
