

import { register_Controller } from './Register.Controller.js';
import { login_Controller } from './Login.Controller.js';
import { email_Verification_Controller, email_Verification_Resend_Controller } from './Email_verification.Controller.js';

import { password_Reset_Req_Controller, passwrod_reset_Verification_Resend_Controller, password_Rest_Verification_Controller, password_Reset_Final_Controller, password_Change_Controller } from "./password_Reset_Management.Controller.js";

import { google_Oauth_Controller } from './Google_Oauth.Controller.js';

import {
    OTP_Setup_Controller,
    verify_OTP_Setup_Controller,
    disable_2FA_REQ_Controller,
    disable_2FA_Controller,
    login_2fa_verify_Controller
} from "./two_factor_auth.Controller.js";


import {
    get_sessions_controller,
    revoke_all_controller,
    revoke_session_controller
} from "./session_management.Controller.js";




export {

    //Login / Register
    register_Controller,
    login_Controller,


    // Google Oauth
    google_Oauth_Controller,

    // Email Controllers
    email_Verification_Controller,
    email_Verification_Resend_Controller,

    // Password Reset Controllers
    password_Reset_Req_Controller,
    password_Rest_Verification_Controller,
    password_Reset_Final_Controller,
    passwrod_reset_Verification_Resend_Controller,
    password_Change_Controller,

    // Sessions Management
    get_sessions_controller,
    revoke_all_controller,
    revoke_session_controller,


    // 2FA

    OTP_Setup_Controller,
    verify_OTP_Setup_Controller,
    disable_2FA_REQ_Controller,
    disable_2FA_Controller,
    login_2fa_verify_Controller
}