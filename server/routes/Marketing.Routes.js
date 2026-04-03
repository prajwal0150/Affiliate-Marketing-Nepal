import express from "express";
import {
  subscribe_newsletter_Controller,
  unsubscribe_newsletter_Controller,
  get_subscription_status_Controller
} from "../controllers/Marketing_Controller/Newsletter.Controller.js";
import {
  get_all_subscribers_Controller,
  send_bulk_marketing_email_Controller
} from "../controllers/Marketing_Controller/Marketing.Controller.js";

import { requireAuth } from "../middleware/Authentication_Middleware.js";
import { requirePermission } from '../middleware/Role_Base_Access_Middleware.js';
import { verifyCSRF_Middleware } from "../middleware/Csrf_Middleware.js";
import { medium_RateLimit, regular_RateLimit } from "../middleware/RateLimit_Middleware.js";

const router = express.Router();

// Private routes (Authenticated users only)
router.post("/marketing/subscribe", requireAuth, regular_RateLimit, verifyCSRF_Middleware, subscribe_newsletter_Controller);
router.post("/marketing/unsubscribe", requireAuth, regular_RateLimit, verifyCSRF_Middleware, unsubscribe_newsletter_Controller);

// Logged-in user self-management
router.get("/marketing/subscription_status", regular_RateLimit, verifyCSRF_Middleware, requireAuth, get_subscription_status_Controller);

// Admin-only Marketing Routes
router.get("/marketing/subscribers", regular_RateLimit, verifyCSRF_Middleware, requireAuth, requirePermission("canManageMarketing"), get_all_subscribers_Controller);
router.post("/marketing/send_bulk", medium_RateLimit, verifyCSRF_Middleware, requireAuth, requirePermission("canManageMarketing"), send_bulk_marketing_email_Controller);

export default router;
