import express from "express";
import {
    get_All_Users_Controller,
    update_User_Controller,
    delete_User_Controller,
    update_Profile_Controller,
    update_Profile_Page_Controller,
    get_Me_Controller,
    get_Profile_Page_Controller,
    delete_Me_Controller
} from "../controllers/users_management_Controller/Users_Main.Controller.js";

import { 
    get_Profile_Products_Controller,
    get_Product_Details_Controller
} from "../controllers/Product_Controller/Product.Controller.js";

import {
    update_Profile_Validation,
    update_Profile_Page_Validation,
    get_All_Users_Validation,
    update_User_Validation,
    delete_User_Validation,
} from "../middleware/Validation_Middleware.js";
import {
     regular_RateLimit, // Regular Rate Limit { 200 req, 5min}
    medium_RateLimit,   // Medium Rate Limit { 20 req, 5min}
    strict_RateLimit, // Strict Rate Limit { 10 req, 5 min}
} from "../middleware/RateLimit_Middleware.js";


import { upload, handleMulterErrors } from "../services/Multer_Service.js";
import { verifyCSRF_Middleware } from "../middleware/Csrf_Middleware.js";
import { requireAuth } from "../middleware/Authentication_Middleware.js";
import { requirePermission } from '../middleware/Role_Base_Access_Middleware.js';

const router = express.Router();


// ---------------------User Management-----------------------
router.get("/auth/user/get_all_users", regular_RateLimit, verifyCSRF_Middleware, requireAuth, requirePermission("canAccessUsers"), get_All_Users_Validation, get_All_Users_Controller);

// ---------------------User Management Update-----------------------
router.put("/auth/users/update/:id", medium_RateLimit, verifyCSRF_Middleware, requireAuth, requirePermission("canManageUsers"), update_User_Validation, update_User_Controller);


// ---------------------User Management Delete-----------------------
router.delete("/auth/users/delete/:id", strict_RateLimit, verifyCSRF_Middleware, requireAuth, requirePermission("canManageUsers"), delete_User_Validation, delete_User_Controller);

// ---------------------User Self Delete-----------------------
router.delete("/auth/user/delete_me", strict_RateLimit, verifyCSRF_Middleware, requireAuth, delete_Me_Controller);

// ---------------------User Me-----------------------
router.get("/auth/users/me", regular_RateLimit, verifyCSRF_Middleware, requireAuth, get_Me_Controller);


// ---------------------User Profile Update-----------------------
router.put("/auth/users/update_profile", medium_RateLimit, verifyCSRF_Middleware, requireAuth, update_Profile_Validation, upload.single("profile_pic"), handleMulterErrors, update_Profile_Controller);

// ---------------------User Profile Page Update-----------------------
router.put(
    "/auth/users/update_profile_page",
    medium_RateLimit,
    verifyCSRF_Middleware,
    requireAuth,
    update_Profile_Page_Validation,
    upload.fields([
        { name: "cover_image", maxCount: 1 },
        { name: "ad_banner_image", maxCount: 1 }
    ]),
    handleMulterErrors,
    update_Profile_Page_Controller
);

// ---------------------Public Profile Page-----------------------
router.get("/profile/:slug", regular_RateLimit, get_Profile_Page_Controller);
router.get("/profile/:slug/products", regular_RateLimit, get_Profile_Products_Controller);
router.get("/public/product/:id", regular_RateLimit, get_Product_Details_Controller);

export default router;