import express from "express";
import {
  // Orders
  checkout_Order_Controller,
  get_My_Orders_Controller,
  get_Order_Info_Controller,
  get_Received_Orders_Controller,
  update_Order_Status_Controller,
  cancel_Order_Controller,
  delete_Order_Controller,
  track_Order_Controller
} from "../controllers/order_management_Controller/Order_Main.Controller.js";

import {
  // Cart
  get_Cart_Controller,
  add_To_Cart_Controller,
  update_Cart_Quantity_Controller,
  remove_From_Cart_Controller,
  clear_Cart_Controller
} from "../controllers/Cart_Controller/Cart_Main.Controller.js";

import {
  // Order Validations
  checkout_Validation,
  get_My_Orders_Validation,
  cancel_Order_Validation,
  admin_Get_Orders_Validation,
  admin_Update_Order_Status_Validation,

  // Cart Validations
  add_To_Cart_Validation,
  remove_From_Cart_Validation,
  update_Cart_Quantity_Validation
} from "../middleware/Validation_Middleware.js";

import {
  regular_RateLimit,
  medium_RateLimit,
  strict_RateLimit
} from "../middleware/RateLimit_Middleware.js";

import { requireAuth } from "../middleware/Authentication_Middleware.js";
import { verifyCSRF_Middleware } from "../middleware/Csrf_Middleware.js";

const router = express.Router();

/**
 * ============================================================================
 * CART ROUTES
 * ============================================================================
 */

router.get("/auth/cart", regular_RateLimit, requireAuth, get_Cart_Controller);

router.post(
  "/auth/cart/add",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  add_To_Cart_Validation,
  add_To_Cart_Controller
);

router.patch(
  "/auth/cart/:cart_id",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  update_Cart_Quantity_Validation,
  update_Cart_Quantity_Controller
);

router.delete(
  "/auth/cart/:cart_id",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  remove_From_Cart_Validation,
  remove_From_Cart_Controller
);

router.delete(
  "/auth/cart/clear",
  strict_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  clear_Cart_Controller
);

/**
 * ============================================================================
 * BUYER ORDER ROUTES
 * ============================================================================
 */

router.post(
  "/auth/orders/checkout",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  checkout_Validation,
  checkout_Order_Controller
);

router.post(
  "/public/orders/checkout",
  medium_RateLimit,
  verifyCSRF_Middleware,
  checkout_Validation,
  checkout_Order_Controller
);

router.get(
  "/public/orders/track/:order_number",
  regular_RateLimit,
  track_Order_Controller
);

router.get(
  "/auth/orders/my-orders",
  regular_RateLimit,
  requireAuth,
  get_My_Orders_Validation,
  get_My_Orders_Controller
);

router.get(
  "/auth/orders/:id",
  regular_RateLimit,
  requireAuth,
  get_Order_Info_Controller
);

router.patch(
  "/auth/orders/:id/cancel",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  cancel_Order_Validation,
  cancel_Order_Controller
);

router.delete(
  "/auth/orders/:id",
  strict_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  delete_Order_Controller
);

/**
 * ============================================================================
 * VENDOR / SELLER ROUTES
 * ============================================================================
 */

// Get orders where current user is a vendor (receiver)
router.get(
  "/auth/vendor/orders",
  regular_RateLimit,
  requireAuth,
  admin_Get_Orders_Validation,
  get_Received_Orders_Controller
);

// Update order status (as a vendor)
router.patch(
  "/auth/vendor/orders/:id",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  admin_Update_Order_Status_Validation,
  update_Order_Status_Controller
);

export default router;
