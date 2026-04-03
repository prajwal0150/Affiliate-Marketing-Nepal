import { pool } from "../../database/Database.js";
import {
  generate_Six_Digits_OTP,
  generate_Secure_Token_utils,
} from "../../utils/Generator_Utils.js";
import {
  password_Change_Req_Service,
  Password_Changed_Notification_Service,
} from "../../services/Email_Service.js";
import bcrypt from "bcrypt";
import { createNotification } from "../../services/Notification_Service.js";

/**
 * @desc Handles user Password Reset Email Verification
 *  - Verify Email
 *  - Email Verification Status Update
 * @route POST /api/auth/user/password_reset_verify
 */

export const password_Rest_Verification_Controller = async (req, res, next) => {
  try {
    const { email, code } = req.body;

    // ==============================
    // 1. BASIC INPUT VALIDATION
    // ==============================
    if (!email || !code) {
      return res.status(400).json({
        success: false,
        error: "Email and code are required.",
      });
    }

    // ==============================
    // 2. FETCH USER DATA
    // ==============================
    const [user_rows] = await pool.execute(
      `SELECT user_id,email
       FROM users WHERE email = ?`,
      [email],
    );

    if (user_rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid email or code.",
      });
    }

    const user = user_rows[0];

    // ==============================
    // 3. EMAIL VERIFICATION STATUS UPDATE
    // ==============================

    //Query to valid if the code is valid or not
    const email_verification_query = `
            SELECT user_id,token_type FROM user_tokens WHERE user_id = ? AND token =? AND  token_type =? AND used =? AND expires_at > NOW()
        `;

    const [user_email_verification] = await pool.execute(
      email_verification_query,
      [user.user_id, code, "password_reset", false],
    );

    if (user_email_verification.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid Or Expired Code.",
      });
    }

    // 32-hex string and set 2 - minute expiry
    const reset_token = generate_Secure_Token_utils();
    const reset_token_Expires = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes

    // ========================================================
    // 4. STORE 32-hex String  IN DATABASE
    // ========================================================
    if (reset_token) {
      const Reg_Email_Verfi_query = `
        INSERT INTO user_tokens (user_id, token, token_type, expires_at, used)
        VALUES (?, ?, ?, ?, ?)
      `;

      const [Red_Email_Verifi_row] = await pool.execute(Reg_Email_Verfi_query, [
        user.user_id,
        reset_token,
        "password_reset",
        reset_token_Expires,
        false,
      ]);

      // If OTP insert fails, still proceed but notify user
      if (Red_Email_Verifi_row.affectedRows === 0) {
        return res.status(400).json({
          success: false,
          error: "failed to setup reset_token!",
        });
      }
    }

    return res.status(200).json({
      success: true,
      message:
        "Your email has been successfully verified. You can now change your password within the next 2 minutes.",
      token: reset_token,
    });
  } catch (err) {
    // ========================================================
    // 5. GLOBAL ERROR HANDLER
    // ========================================================
    // Pass unexpected errors to centralized error middleware
    next(err);
  }
};

/**
 * @desc Handles user Password Reset Request
 *  - Sends Email Verification OTP Code for password Reset
 * @route POST /api/auth/user/password_reset_req
 * @route POST /api/auth/user/password_reset_req_resend
 *
 */

export const password_Reset_Req_Controller = async (req, res, next) => {
  try {
    const { email } = req.body;

    // ==============================
    // 1. BASIC INPUT VALIDATION
    // ==============================
    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Email is required.",
      });
    }

    // ==============================
    // 2. FETCH USER DATA AND CHECK LOGIN METHOD
    // ==============================
    const [user_rows] = await pool.execute(
      `SELECT user_id,email,google_id
       FROM users WHERE email = ?`,
      [email],
    );

    if (user_rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: "User with this email does't exist.",
      });
    }

    const user = user_rows[0];

    if (user.google_id !== null) {
      return res.status(400).json({
        success: false,
        error:
          "You are logged in with Google. Please use Google Sign-In to reset your password.",
      });
    }

    // 6 - digit OTP and set 2 - minute expiry
    const email_OTP = generate_Six_Digits_OTP();
    const email_OTP_Expires = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes

    // ========================================================
    // 3. STORE OTP IN DATABASE
    // ========================================================
    if (email_OTP) {
      const Reg_Email_Verfi_query = `
        INSERT INTO user_tokens (user_id, token, token_type, expires_at, used)
        VALUES (?, ?, ?, ?, ?)
      `;

      const [Red_Email_Verifi_row] = await pool.execute(Reg_Email_Verfi_query, [
        user.user_id,
        email_OTP,
        "password_reset",
        email_OTP_Expires,
        false,
      ]);

      // If OTP insert fails, still proceed but notify user
      if (Red_Email_Verifi_row.affectedRows === 0) {
        return res.status(400).json({
          success: false,
          error: "failed to send email verification code!",
        });
      }

      // ========================================================
      // 4. SEND EMAIL VERIFICATION (ASYNC)
      // ========================================================
      // Send the OTP via email — non-blocking (no await)
      password_Change_Req_Service(email, email_OTP);
    }

    // Password Reset Request Notification
    await createNotification({
      user_id: user.user_id,
      title: "Password Reset Requested",
      link: "/dashboard/settings",
      description:
        "We received a request to reset your password. If this was you, please complete the reset. If not, secure your account immediately using 2FA.",
      icon: "fa-solid fa-lock",
      type: "security",
    });

    // ========================================================
    // 5. SUCCESS RESPONSE
    // ========================================================
    return res.status(200).json({
      success: true,
      message: "A six-digit code has been sent to your email.",
    });
  } catch (err) {
    // ========================================================
    // 6. GLOBAL ERROR HANDLER
    // ========================================================
    // Pass unexpected errors to centralized error middleware
    next(err);
  }
};

/**
 * @desc Handles user Password Reset Final
 * @route POST /api/auth/user/password_reset_final
 *  - Clear Old Tokens After Verification.
 */

export const password_Reset_Final_Controller = async (req, res, next) => {
  try {
    const { password, confirm_password, token } = req.body;

    // ==============================
    // 1. BASIC INPUT VALIDATION
    // ==============================
    if (!password || !confirm_password || !token) {
      return res.status(400).json({
        success: false,
        error: "Password & Confirm Password & Token is required.",
      });
    }

    // ==============================
    // 2. Token Validation
    // ==============================
    const [user_exist_check] = await pool.execute(
      `SELECT user_id
       FROM user_tokens WHERE token = ? AND token_type=? AND expires_at > NOW() AND used= ?`,
      [token, "password_reset", false],
    );

    if (user_exist_check.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid Or Expired Token.",
      });
    }

    const user = user_exist_check[0];
    const [user_details] = await pool.execute(
      `SELECT user_id ,email FROM users WHERE user_id =?`,
      [user.user_id],
    );

    const hash_password = await bcrypt.hash(password, 10);

    // ========================================================
    // 3. UPDATE PASSWORD AND DELETE TOKEN IN DATABASE
    // ========================================================

    const update_Password = await pool.execute(
      `UPDATE users SET password=?,session_version=?  WHERE user_id =?`,
      [hash_password, 1, user.user_id],
    );

    if (update_Password.affectedRows === 0) {
      return res.status(400).json({
        success: false,
        error: "Failed to update password!",
      });
    }

    // Delete tokens
    await pool.execute(
      `DELETE FROM user_tokens WHERE user_id=? AND token_type=?`,
      [user.user_id, "password_reset"],
    );

    //Send Email
    Password_Changed_Notification_Service(user_details[0].email);

    // Password Reset Successful Notification
    await createNotification({
      user_id: user.user_id,
      title: "Password Changed Successfully",
      link: "/support",
      description:
        "Your password has been changed successfully. If this wasn’t you, please secure your account immediately or contact support.",
      icon: "fa-solid fa-lock-open",
      type: "security",
    });

    // ========================================================
    // 4. SUCCESS RESPONSE
    // ========================================================
    return res.status(200).json({
      success: true,
      message: "Your password was updated successfully.",
    });
  } catch (err) {
    // ========================================================
    // 5. GLOBAL ERROR HANDLER
    // ========================================================
    // Pass unexpected errors to centralized error middleware
    next(err);
  }
};

/**
 * @desc Handles user Password Reset Code Resend
 * @route POST /api/auth/user/password_reset_code_resend
 *  - Sends new verification code
 */

export const passwrod_reset_Verification_Resend_Controller = async (
  req,
  res,
  next,
) => {
  try {
    const { email } = req.body;

    // ==============================
    // 1. BASIC INPUT VALIDATION
    // ==============================
    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Email is required.",
      });
    }

    // ==============================
    // 2. FETCH USER DATA
    // ==============================
    const [user_rows] = await pool.execute(
      `SELECT user_id,email
       FROM users WHERE email = ?`,
      [email],
    );

    if (user_rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid email.",
      });
    }

    const user = user_rows[0];

    // 6 - digit OTP and set 2 - minute expiry
    const email_OTP = generate_Six_Digits_OTP();
    const email_OTP_Expires = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes

    // ========================================================
    // 3. STORE OTP IN DATABASE
    // ========================================================
    if (email_OTP) {
      const Reg_Email_Verfi_query = `
        INSERT INTO user_tokens (user_id, token, token_type, expires_at, used)
        VALUES (?, ?, ?, ?, ?)
      `;

      const [Red_Email_Verifi_row] = await pool.execute(Reg_Email_Verfi_query, [
        user.user_id,
        email_OTP,
        "password_reset",
        email_OTP_Expires,
        false,
      ]);

      // If OTP insert fails, still proceed but notify user
      if (Red_Email_Verifi_row.affectedRows === 0) {
        return res.status(400).json({
          success: false,
          error: "failed to send  verification code!",
        });
      }

      // ========================================================
      // 4. SEND EMAIL VERIFICATION (ASYNC)
      // ========================================================
      // Send the OTP via email — non-blocking (no await)
      password_Change_Req_Service(email, email_OTP);
    }

    // ========================================================
    // 5. SUCCESS RESPONSE
    // ========================================================
    return res.status(200).json({
      success: true,
      message: "A six-digit code has been sent to your email.",
    });
  } catch (err) {
    // ========================================================
    // 6. GLOBAL ERROR HANDLER
    // ========================================================
    // Pass unexpected errors to centralized error middleware
    next(err);
  }
};

/**
 * @desc Handles user Password Reset Final
 * @route POST /api/auth/user/password_reset_final
 *  - Clear Old Tokens After Verification.
 */

export const password_Change_Controller = async (req, res, next) => {
  try {
    const { password, confirm_password, current_password } = req.body;
    const user_id = req.user.user_id;

    // ==============================
    // 1. BASIC INPUT VALIDATION
    // ==============================
    if (!password || !confirm_password || !current_password) {
      return res.status(400).json({
        success: false,
        error: "Password & Confirm Password & current_password is required.",
      });
    }

    // ==============================
    // 2. FETCH USER DATA
    // ==============================
    const [user_rows] = await pool.execute(
      `SELECT user_id, password, google_id FROM users WHERE user_id = ?`,
      [user_id],
    );
    if (user_rows.length === 0) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    const user = user_rows[0];
    if (user.google_id) {
       return res.status(403).json({ success: false, error: "Google OAuth users cannot change password manually. Please use Google settings." });
    }

    // ==============================
    // 3. PASSWORD VALIDATION AND PASSWORD UPDATE
    // ==============================

    if (password !== confirm_password) {
      return res.status(400).json({
        success: false,
        error: "New Password doesn't match with Confirm password.",
      });
    }

    const valid_password = await bcrypt.compare(
      current_password,
      user.password,
    );

    if (!valid_password) {
      return res.status(400).json({
        success: false,
        error: "Invalid current password.",
      });
    }

    // Hash user password with bcrypt to ensure secure storage
    const hash_password = await bcrypt.hash(password, 10);

    const [update_password] = await pool.execute(
      `UPDATE users SET password = ?, session_version =? WHERE user_id = ?`,
      [hash_password, 1, user.user_id],
    );

    if (update_password.affectedRows === 0) {
      return res.status(400).json({
        success: false,
        error: "Failed to update password..",
      });
    }

    // Password Reset Successful Notification
    await createNotification({
      user_id: user.user_id,
      title: "Password Changed Successfully",
      link: "/reset_password",
      description: "Your password has been changed successfully via dashboard.",
      icon: "fa-solid fa-shield-halved",
      type: "security",
    });

    // ========================================================
    // 4. SUCCESS RESPONSE
    // ========================================================
    return res.status(200).json({
      success: true,
      message: "Your password was updated successfully.",
    });
  } catch (err) {
    // ========================================================
    // 5. GLOBAL ERROR HANDLER
    // ========================================================
    // Pass unexpected errors to centralized error middleware
    next(err);
  }
};
