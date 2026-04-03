import express from "express";
import {
  create_Product_Controller,
  get_My_Products_Controller,
  update_Product_Controller,
  delete_Product_Controller
} from "../controllers/Product_Controller/Product.Controller.js";

import {
  create_Product_Validation,
  update_Product_Validation,
  delete_Product_Validation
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
 * @route   GET /api/auth/products/my-products
 * @desc    Get current user's direct products
 * @access  Private
 */
router.get(
  "/auth/products/my-products",
  regular_RateLimit,
  requireAuth,
  get_My_Products_Controller
);

/**
 * @route   POST /api/auth/products
 * @desc    Create a new product
 * @access  Private
 */
router.post(
  "/auth/products",
  medium_RateLimit,
  upload.single("product_image"),
  handleMulterErrors,
  verifyCSRF_Middleware,
  requireAuth,
  check_Subscription_Limit('product'),
  create_Product_Validation,
  create_Product_Controller
);

/**
 * @route   PATCH /api/auth/products/:id
 * @desc    Update a product
 * @access  Private
 */
router.patch(
  "/auth/products/:id",
  medium_RateLimit,
  upload.single("product_image"),
  handleMulterErrors,
  verifyCSRF_Middleware,
  requireAuth,
  update_Product_Validation,
  update_Product_Controller
);

/**
 * @route   DELETE /api/auth/products/:id
 * @desc    Delete a product
 * @access  Private
 */
router.delete(
  "/auth/products/:id",
  strict_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  delete_Product_Validation,
  delete_Product_Controller
);

export default router;
