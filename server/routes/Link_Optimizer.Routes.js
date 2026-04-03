import express from "express";
import {
  shorten_URL_Controller,
  get_My_Short_Links_Controller,
  redirect_Short_URL_Controller,
  delete_Short_Link_Controller,
  get_Link_Info_Controller
} from "../controllers/Link_Optimizer_Controller/Link_Optimizer_Main.Controller.js";

import {
  shorten_URL_Validation,
  redirect_URL_Validation
} from "../middleware/Validation_Middleware.js";

import {
  regular_RateLimit,
  medium_RateLimit,
  strict_RateLimit
} from "../middleware/RateLimit_Middleware.js";

import { requireAuth } from "../middleware/Authentication_Middleware.js";
import { verifyCSRF_Middleware } from "../middleware/Csrf_Middleware.js";
import { check_Subscription_Limit } from "../middleware/Subscription_Validator.js";

const router = express.Router();

// Public: Redirect to original URL
// Note: This matches /l/:token
router.get(
  "/l/:token",
  regular_RateLimit,
  redirect_URL_Validation,
  redirect_Short_URL_Controller
);

// Public API for client-side redirection
router.get(
  "/api/public/l/:token",
  regular_RateLimit,
  redirect_URL_Validation,
  get_Link_Info_Controller
);

// Private: Shorten a new URL
router.post(
  "/api/auth/links/shorten",
  medium_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  check_Subscription_Limit('shortlink'),
  shorten_URL_Validation,
  shorten_URL_Controller
);

// Private: Get user's shortened links
router.get(
  "/api/auth/links/my-links",
  regular_RateLimit,
  requireAuth,
  get_My_Short_Links_Controller
);

// Private: Delete a link
router.delete(
  "/api/auth/links/:id",
  strict_RateLimit,
  verifyCSRF_Middleware,
  requireAuth,
  delete_Short_Link_Controller
);

export default router;
