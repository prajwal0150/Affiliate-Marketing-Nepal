import express from "express";
import {
  // Products
  create_Affiliate_Product_Controller,
  get_All_Affiliate_Products_Controller,
  get_My_Affiliate_Products_Controller,
  update_Affiliate_Product_Controller,
  delete_Affiliate_Product_Controller,
  track_Product_Click_Controller,
  get_User_Affiliate_Products_Controller
} from "../controllers/Affiliate_Product_Controller/Affiliate_Product_Main.Controller.js";

import {
  // Analytics
  get_Affiliate_Analytics_Controller
} from "../controllers/Affiliate_Analytics_Controller/Affiliate_Analytics_Main.Controller.js";

import {
  create_Affiliate_Product_Validation,
  update_Affiliate_Product_Validation,
  track_Affiliate_Click_Validation
} from "../middleware/Validation_Middleware.js";

import {
  regular_RateLimit,
  medium_RateLimit,
  strict_RateLimit
} from "../middleware/RateLimit_Middleware.js";

import { requireAuth } from "../middleware/Authentication_Middleware.js";
import { verifyCSRF_Middleware } from "../middleware/Csrf_Middleware.js";
import { check_Subscription_Limit } from "../middleware/Subscription_Validator.js";
import { upload, handleMulterErrors } from "../services/Multer_Service.js";

const router = express.Router();

/**
 * ============================================================================
 * AFFILIATE EXTERNAL PRODUCTS ROUTES
 * ============================================================================
 */

// Public: Get all active affiliate products
router.get(
  "/affiliate/products",
  regular_RateLimit,
  get_All_Affiliate_Products_Controller
);

// Track click on an external link (Public)
router.post(
  "/affiliate/products/:id/click",
  medium_RateLimit,
  track_Affiliate_Click_Validation,
  track_Product_Click_Controller
);

// Public: Get all active affiliate products for a specific user
router.get(
  "/affiliate/user-products/:user_id",
  regular_RateLimit,
  get_User_Affiliate_Products_Controller
);

// Private: Create a new affiliate product
router.post(
  "/auth/affiliate/products",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  check_Subscription_Limit('affiliate'),
  upload.single("product_image"),
  handleMulterErrors,
  create_Affiliate_Product_Validation,
  create_Affiliate_Product_Controller
);

// Private: Get my posted affiliate products
router.get(
  "/auth/affiliate/my-products",
  regular_RateLimit,
  requireAuth,
  get_My_Affiliate_Products_Controller
);

// Private: Update affiliate product
router.patch(
  "/auth/affiliate/products/:id",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  upload.single("product_image"),
  handleMulterErrors,
  update_Affiliate_Product_Validation,
  update_Affiliate_Product_Controller
);

// Private: Delete affiliate product
router.delete(
  "/auth/affiliate/products/:id",
  strict_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  delete_Affiliate_Product_Controller
);

/**
 * ============================================================================
 * AFFILIATE ANALYTICS ROUTES
 * ============================================================================
 */

router.get(
  "/auth/affiliate/analytics",
  regular_RateLimit,
  requireAuth,
  get_Affiliate_Analytics_Controller
);

export default router;
