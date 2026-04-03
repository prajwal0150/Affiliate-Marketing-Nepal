import multer from "multer";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import fs from "fs";

// Get __dirname equivalent in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const upload_root = join(__dirname, "../uploads");

// Allowed MIME types per context
const ALLOWED_MIME = {
  profile: ["image/jpeg", "image/png", "image/webp"],
  product: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "video/mp4",
    "video/webm",
    "video/ogg",
    "video/mov",
    "video/avi",
  ],
  slider: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  ads: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  stuffs: ["image/jpeg", "image/png", "image/webp"],
  others: ["image/jpeg", "image/png", "image/webp"],
  chat: ["image/jpeg", "image/png", "image/webp"],
  payment_proof: ["image/jpeg", "image/png", "image/webp"],
  shop: ["image/jpeg", "image/png", "image/webp", "image/gif"],
};

// Storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const { context } = req.query;

    const user_id = req.session?.user?.user_id || "unknown";

    let upload_folder = upload_root;

    switch (context) {
      case "profile_pic":
        upload_folder = join(upload_root, `public/users/profile/${user_id}`);
        break;
      case "profile_page":
        upload_folder = join(upload_root, `public/users/profile_page/${user_id}`);
        break;
      case "payment_proof":
        upload_folder = join(
          upload_root,
          `private/users/payment_proof/${user_id}`,
        );
        break;
      case "product":
        upload_folder = join(upload_root, "public/products");
        break;
      case "stuffs":
        upload_folder = join(upload_root, "public/stuffs");
        break;
      case "shop":
        upload_folder = join(upload_root, "public/shop_products");
        break;
      case "sliders":
        upload_folder = join(upload_root, "public/sliders");
        break;
      case "banners":
        upload_folder = join(upload_root, "public/banners");
        break;
      case "comments":
        upload_folder = join(upload_root, "public/comments");
        break;
      case "chat":
        upload_folder = join(upload_root, "public/chat");
        break;
      default:
        upload_folder = join(upload_root, "public/others");
        break;
    }

    // Ensure the folder exists
    fs.mkdirSync(upload_folder, { recursive: true });

    cb(null, upload_folder);
  },

  filename: function (req, file, cb) {
    const ext = file.originalname.split(".").pop();
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}.${ext}`;
    cb(null, filename);
  },
});

// File filter based on context
const fileFilter = (req, file, cb) => {
  const context = req.query.context || "others";
  const allowed = ALLOWED_MIME[context] || ALLOWED_MIME.others;

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Invalid file type for context '${context}'. Allowed types: ${allowed.join(
          ", ",
        )}`,
      ),
      false,
    );
  }
};

// 100MB max file size
export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024 },
});

// middleware/handleMulterErrors.js
export const handleMulterErrors = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    switch (error.code) {
      case "LIMIT_FILE_SIZE":
        return res.status(400).json({
          success: false,
          message: "File too large. Maximum allowed size is 200MB.",
        });

      case "LIMIT_FILE_COUNT":
        return res.status(400).json({
          success: false,
          message: "Too many files uploaded.",
        });

      case "LIMIT_UNEXPECTED_FIELD":
        return res.status(400).json({
          success: false,
          message: `Unexpected field: ${error.field}. Please check the field name.`,
        });

      default:
        return res.status(400).json({
          success: false,
          message: "File upload error: " + error.message,
        });
    }
  }

  // Custom file type error from fileFilter
  if (error.message && error.message.includes("Invalid file type")) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  // Pass non-Multer errors forward
  next(error);
};
