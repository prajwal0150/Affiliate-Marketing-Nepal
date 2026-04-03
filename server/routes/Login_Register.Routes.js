import express from "express";
import {
    register_Controller,
    login_Controller,
    email_Verification_Controller,
    email_Verification_Resend_Controller,
    password_Reset_Req_Controller,
    password_Rest_Verification_Controller,
    password_Reset_Final_Controller,
    passwrod_reset_Verification_Resend_Controller,
    get_sessions_controller,
    revoke_all_controller,
    revoke_session_controller,
    password_Change_Controller,
    OTP_Setup_Controller,
    verify_OTP_Setup_Controller,
    disable_2FA_REQ_Controller,
    disable_2FA_Controller,
    google_Oauth_Controller,
    login_2fa_verify_Controller
} from "../controllers/Authentication_Controller/Auth_Main.Controller.js";

import { pool } from "../database/Database.js";

import {
    signup_Validation,
    signIn_Validation,
    email_Validation,
    email_OTP_Validation,
    reset_Password_Validation,
    Revoke_Session_Validation,
    password_change_validation,
    OTP_Setup_Validation,
    verify_OTP_Setup_Validation,
    disable_2FA_Validation,
    disable_2FA_REQ_Validation


} from "../middleware/Validation_Middleware.js";

import { generateCSRF_Middleware, verifyCSRF_Middleware } from "../middleware/Csrf_Middleware.js";
import { requireAuth, check_client_auth, check_admin_auth, check_general_auth } from "../middleware/Authentication_Middleware.js";


import {
    signUp_RateLimit, // SignUp Rate Limit { 5 req, 10 min}
    signIn_RateLimit, // SignIn Rate Limit { 6 req, 10 min}
    csrf_RateLimit,  // CSRF Rate Limit { 100 req, 5min}
    regular_RateLimit, // Regular Rate Limit { 200 req, 5min}
    strict_RateLimit, // Strict Rate Limit { 10 req, 5 min}
    authCheck_RateLimit, // Auth check Rate Limit { 1000 req, 5 min}
} from "../middleware/RateLimit_Middleware.js";
import passport from "passport";


const router = express.Router();




//  ---------------------Get CSRF Token-----------------------
router.get("/auth/user/get_csrf", csrf_RateLimit, generateCSRF_Middleware);

// ---------------------Auth Checks-----------------------
router.get("/auth/check/client", authCheck_RateLimit, check_client_auth);
router.get("/auth/check/admin", authCheck_RateLimit, check_admin_auth);
router.get("/auth/check/general", authCheck_RateLimit, check_general_auth);




// ---------------------Register-----------------------
router.post("/auth/user/register", signUp_RateLimit, verifyCSRF_Middleware, signup_Validation, register_Controller);

// ---------------------Login-----------------------
router.post("/auth/user/login", signIn_RateLimit, verifyCSRF_Middleware, signIn_Validation, login_Controller);

// ---------------------Logout-----------------------
router.get("/auth/user/logout", regular_RateLimit, verifyCSRF_Middleware, requireAuth, (req, res) => {
    res.clearCookie("U_A_T", {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/",
    });
    req.session.destroy( );
    res.status(200).json({
        success: true,
        message: "Logout successful."
    })
});


// ---------------------Email_Verify-----------------------
router.post("/auth/user/email_verify", strict_RateLimit, verifyCSRF_Middleware, email_OTP_Validation, email_Verification_Controller);

// ---------------------Email_Verify_Resend-----------------------
router.post("/auth/user/email_verify_resend", strict_RateLimit, verifyCSRF_Middleware, email_Validation, email_Verification_Resend_Controller);


//  ---------------------GOOGLE OAUTH----------------------


router.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get("/auth/user/googlecallback", passport.authenticate("google", { failureRedirect: "/login" }), google_Oauth_Controller);


//  --------------------- Password Reset Req -------------------------------------------------------------------
router.post("/auth/user/password_reset_req", strict_RateLimit, verifyCSRF_Middleware, email_Validation, password_Reset_Req_Controller)

//  --------------------- Password Reset Verify ----------------------
router.post("/auth/user/password_reset_verify", strict_RateLimit, verifyCSRF_Middleware, email_OTP_Validation, password_Rest_Verification_Controller)

//  --------------------- Password Reset Verification Code Resend ----------------------
router.post("/auth/user/password_reset_code_resend", strict_RateLimit, verifyCSRF_Middleware, email_Validation, passwrod_reset_Verification_Resend_Controller)


//  --------------------- Password Update ----------------------
router.post("/auth/user/password_reset_final", strict_RateLimit, verifyCSRF_Middleware, reset_Password_Validation, password_Reset_Final_Controller)



//  --------------------- Setting  Update Password ----------------------
router.post("/auth/user/password_change", strict_RateLimit, verifyCSRF_Middleware, requireAuth, password_change_validation, password_Change_Controller)




//  --------------------- Session Management --------------------------------------------------------------
router.get("/auth/user/get_sessions", regular_RateLimit, verifyCSRF_Middleware, requireAuth, get_sessions_controller)

router.post("/auth/user/revoke_session", strict_RateLimit, verifyCSRF_Middleware, requireAuth, Revoke_Session_Validation, revoke_session_controller)

router.get("/auth/user/log_out_from_all", strict_RateLimit, verifyCSRF_Middleware, requireAuth, revoke_all_controller)



//  --------------------- 2FA Management -----------------------------------------------------------------------------

//  --------------------- 2FA Setup REQ ----------------------
router.post("/auth/user/2fa_setup", strict_RateLimit, requireAuth, OTP_Setup_Validation, OTP_Setup_Controller)

//  --------------------- 2FA Setup Verify ----------------------
router.post("/auth/user/2fa_verify", strict_RateLimit, requireAuth, verify_OTP_Setup_Validation, verify_OTP_Setup_Controller)

//  --------------------- 2FA Disable Req ----------------------
router.get("/auth/user/2fa_disable_req", strict_RateLimit, requireAuth, disable_2FA_REQ_Validation, disable_2FA_REQ_Controller)

//  --------------------- 2FA Disable Verify ----------------------
router.post("/auth/user/2fa_disable", strict_RateLimit, requireAuth, disable_2FA_Validation, disable_2FA_Controller)


//  --------------------- 2FA Login Email Verify -----------------------------------------------------------------------------
router.post("/auth/user/2fa_login_verify", strict_RateLimit, verify_OTP_Setup_Validation, login_2fa_verify_Controller)








export default router;