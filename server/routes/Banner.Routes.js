import express from "express";
import {
  get_All_Banners_Controller,
  create_Banner_Controller,
  update_Banner_Controller,
  delete_Banner_Controller
} from "../controllers/Banner_Controller/Banner.Controller.js";

import {
  create_Banner_Validation,
  update_Banner_Validation,
  delete_Banner_Validation
} from "../middleware/Validation_Middleware.js";

import {
  regular_RateLimit,
  medium_RateLimit,
  strict_RateLimit
} from "../middleware/RateLimit_Middleware.js";

import { requireAuth } from "../middleware/Authentication_Middleware.js";
import { requirePermission } from "../middleware/Role_Base_Access_Middleware.js";
import { verifyCSRF_Middleware } from "../middleware/Csrf_Middleware.js";
import { upload, handleMulterErrors } from "../services/Multer_Service.js";

const router = express.Router();

// --- Public ---
/**
 * @route   GET /api/banners
 * @desc    Get all active banners
 * @access  Public
 */
router.get("/banners", regular_RateLimit, get_All_Banners_Controller);

// --- Admin Only ---

/**
 * @route   POST /api/auth/admin/banners
 * @desc    Create a new banner
 * @access  Private (Admin)
 */
router.post(
  "/auth/admin/banners",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  requirePermission("canManageBanners"), // Ensure this permission exists or use "admin"
  upload.single("banner_image"),
  handleMulterErrors,
  create_Banner_Validation,
  create_Banner_Controller
);

/**
 * @route   PUT /api/auth/admin/banners/:id
 * @desc    Update a banner
 * @access  Private (Admin)
 */
router.put(
  "/auth/admin/banners/:id",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  requirePermission("canManageBanners"),
  upload.single("banner_image"),
  handleMulterErrors,
  update_Banner_Validation,
  update_Banner_Controller
);

/**
 * @route   DELETE /api/auth/admin/banners/:id
 * @desc    Delete a banner
 * @access  Private (Admin)
 */
router.delete(
  "/auth/admin/banners/:id",
  strict_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  requirePermission("canManageBanners"),
  delete_Banner_Validation,
  delete_Banner_Controller
);

export default router;
