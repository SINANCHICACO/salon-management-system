
import Business from "../models/Business.js";

// Convert business name into a URL-friendly slug
const createSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// Generate a unique business slug
const generateUniqueSlug = async (name) => {
  const baseSlug = createSlug(name) || "business";

  let slug = baseSlug;
  let counter = 1;

  while (await Business.exists({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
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

    const slug = await generateUniqueSlug(name);

    const business = await Business.create({
      owner: req.user._id,
      name: name.trim(),
      slug,
      businessType,
      email: email?.trim().toLowerCase() || "",
      phone: phone?.trim() || "",
      address: address?.trim() || "",
      city: city?.trim() || "",
      state: state?.trim() || "",
      pincode: pincode?.trim() || "",
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Business registration request submitted successfully. Waiting for Super Admin approval.",
      business: {
        id: business._id,
        name: business.name,
        slug: business.slug,
        businessType: business.businessType,
        status: business.status,
        city: business.city,
        createdAt: business.createdAt,
      },
    });
  } catch (error) {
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
    const businesses = await Business.find({
      owner: req.user._id,
    })
      .select("-__v")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: businesses.length,
      businesses,
    });
  } catch (error) {
    console.error("Fetch businesses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your businesses.",
    });
  }
};
