import express from "express";
import {
  create_Subscription_Plan_Controller,
  update_Subscription_Plan_Controller,
  delete_Subscription_Plan_Controller,
  get_All_Subscription_Plans_Controller,
  purchase_Subscription_Controller,
  get_All_Subscription_Requests_Controller,
  approve_Subscription_Request_Controller,
  get_My_Subscription_Controller
} from "../controllers/Subscription_Controller/Subscription_Main.Controller.js";

import {
  create_Subscription_Plan_Validation,
  update_Subscription_Plan_Validation,
  purchase_Subscription_Validation,
  approve_Subscription_Validation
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

// --- Public / General ---
router.get("/subscriptions/plans", regular_RateLimit, get_All_Subscription_Plans_Controller);

// --- User Authenticated ---
router.get("/auth/subscriptions/me", regular_RateLimit, requireAuth, get_My_Subscription_Controller);

router.post(
  "/auth/subscriptions/purchase",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  upload.array("payment_proofs", 2),
  handleMulterErrors,
  purchase_Subscription_Validation,
  purchase_Subscription_Controller
);

// --- Admin Only ---
router.post(
  "/auth/admin/subscriptions/plans",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  requirePermission("canManageSubscriptions"),
  create_Subscription_Plan_Validation,
  create_Subscription_Plan_Controller
);

router.put(
  "/auth/admin/subscriptions/plans/:id",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  requirePermission("canManageSubscriptions"),
  update_Subscription_Plan_Validation,
  update_Subscription_Plan_Controller
);

router.delete(
  "/auth/admin/subscriptions/plans/:id",
  strict_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  requirePermission("canManageSubscriptions"),
  delete_Subscription_Plan_Controller
);

router.get(
  "/auth/admin/subscriptions/requests",
  regular_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  requirePermission("canManageSubscriptions"),
  get_All_Subscription_Requests_Controller
);

router.patch(
  "/auth/admin/subscriptions/requests/:id",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  requirePermission("canManageSubscriptions"),
  approve_Subscription_Validation,
  approve_Subscription_Request_Controller
);

export default router;
