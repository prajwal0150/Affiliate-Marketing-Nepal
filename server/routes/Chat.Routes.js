import express from "express";
import {
  get_Chat_History_Controller,
  get_Chat_Partners_Controller,
  upload_Chat_Image_Controller
} from "../controllers/Chat_Controller/Chat.Controller.js";
import {
  get_Chat_History_Validation,
  get_Chat_Partners_Validation
} from "../middleware/Validation_Middleware.js";
import { requireAuth } from "../middleware/Authentication_Middleware.js";
import { medium_RateLimit } from "../middleware/RateLimit_Middleware.js";
import { upload, handleMulterErrors } from "../services/Multer_Service.js";

const router = express.Router();

// All chat routes require authentication
router.use(requireAuth);

// Get conversation history
router.get("/chat/history/:partner_id", get_Chat_History_Validation, get_Chat_History_Controller);

// Get possible conversation partners (Admins see affiliates, affiliates see admins)
router.get("/chat/partners", get_Chat_Partners_Validation, get_Chat_Partners_Controller);

// Upload chat images
router.post(
  "/chat/upload",
  medium_RateLimit,
  (req, res, next) => { req.query.context = 'chat'; next(); },
  upload.array("chat_images", 3),
  handleMulterErrors,
  upload_Chat_Image_Controller
);

export default router;
