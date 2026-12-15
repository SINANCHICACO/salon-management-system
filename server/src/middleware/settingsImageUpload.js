
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadRoot = path.resolve(process.cwd(), "uploads", "businesses");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const businessId = req.business?._id;

    if (!businessId) {
      return cb(new Error("Active business not found."));
    }

    const businessFolder = path.join(
      uploadRoot,
      String(businessId)
    );

    try {
      fs.mkdirSync(businessFolder, { recursive: true });
      cb(null, businessFolder);
    } catch (error) {
      cb(error);
    }
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    cb(
      null,
      `${file.fieldname}-${Date.now()}${extension}`
    );
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!allowedTypes.includes(file.mimetype)) {
    return cb(
      new Error("Only JPG, PNG and WEBP images are allowed.")
    );
  }

  cb(null, true);
};

const settingsImageUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

export default settingsImageUpload;
