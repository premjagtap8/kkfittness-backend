import multer from "multer";
import path from "path";
import fs from "fs";
import ApiError from "../utils/ApiError.js";

// =====================================================
// CREATE UPLOADER
// =====================================================

const createUploader = (folderName, options = {}) => {
  // Upload path: <project root>/uploads/<folderName>
  const uploadPath = path.join(process.cwd(), "uploads", folderName);

  // Create folder if it doesn't exist
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }

  // Storage
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, uniqueName);
    },
  });

  // File filter
  const fileFilter = (req, file, cb) => {
    if (options.imagesOnly === true) {
      if (file.mimetype && file.mimetype.startsWith("image/")) {
        return cb(null, true);
      }
      return cb(new ApiError(400, "Only image files are allowed", "INVALID_FILE_TYPE"), false);
    }

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      return cb(null, true);
    }

    return cb(
      new ApiError(400, "Only JPG, JPEG, PNG, WEBP and PDF files are allowed", "INVALID_FILE_TYPE"),
      false
    );
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      files: options.maxFiles || 5,
      fileSize: options.maxSize || 5 * 1024 * 1024,
    },
  });
};

// =====================================================
// MEMBER PHOTO UPLOAD
// =====================================================

/*
    Allowed: images only
    Maximum: 5 MB
    Files:   1
    Frontend field name MUST be: photo
*/

export const memberPhotoUpload = createUploader("members", {
  imagesOnly: true,
  maxFiles: 1,
  maxSize: 5 * 1024 * 1024,
});

export { createUploader };