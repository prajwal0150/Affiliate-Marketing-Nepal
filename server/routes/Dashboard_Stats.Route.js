import express from "express";
import {
    //Admin 
    admin_Dashboard_Stats_Controller,
    admin_Dashboard_Weekly_Comparison_Controller,
    admin_Dashboard_Revenue_History_Controller,

    // Client
    user_Dashboard_Stats_Controller
} from "../controllers/DashboardStats_Controller/Dashboard_stats.Main.Controller.js";


import {
    regular_RateLimit, // Regular Rate Limit { 200 req, 5min}

} from "../middleware/RateLimit_Middleware.js";


import {
    admin_Dashboard_stats_Validation
} from "../middleware/Validation_Middleware.js";


import { verifyCSRF_Middleware } from "../middleware/Csrf_Middleware.js";
import { requireAuth } from "../middleware/Authentication_Middleware.js";
import { requirePermission } from '../middleware/Role_Base_Access_Middleware.js';

const router = express.Router();


// --------------------- Admin dashboard statistics-----------------------
router.get("/auth/admin/dashboard/stats",
    regular_RateLimit,
    verifyCSRF_Middleware,
    admin_Dashboard_stats_Validation,
    requireAuth,
    requirePermission("canViewAdminDashboard"),
    admin_Dashboard_Stats_Controller);


// --------------------------  Admin dashboard revenue history (last 30 days)-----------------------

router.get('/auth/admin/dashboard/revenue-history',
    regular_RateLimit,
    verifyCSRF_Middleware,
    admin_Dashboard_stats_Validation,
    requireAuth,
    requirePermission("canViewAdminDashboard"),
    admin_Dashboard_Revenue_History_Controller);


// -------------------------- Admin dashboard weekly comparison-----------------------
router.get('/auth/admin/dashboard/weekly-comparison',
    regular_RateLimit,
    verifyCSRF_Middleware,
    admin_Dashboard_stats_Validation,
    requireAuth,
    requirePermission("canViewAdminDashboard"),
    admin_Dashboard_Weekly_Comparison_Controller);


// -------------------------- User Dashboard-----------------------

router.get('/auth/client/dashboard/stats',
    regular_RateLimit,
    verifyCSRF_Middleware,
    admin_Dashboard_stats_Validation,
    requireAuth,
    requirePermission("canViewClientDashboard"),
    user_Dashboard_Stats_Controller
);




export default router;