import { pool } from "../../database/Database.js";
import { generate_Six_Digits_OTP } from "../../utils/Generator_Utils.js";
import { email_Verification_Service } from "../../services/Email_Service.js";

/**
 * @desc Handles user Email Verification
 *  - Verify Email
 *  - Email Verification Status Update
 *  - Clear Old OTP Codes After Verification.
 * @route POST /api/auth/user/email_verify
 */

export const email_Verification_Controller = async (req, res, next) => {
  try {
    const { email, code } = req.body;

    // Check if a pending Email session exists
    if (!req.session.pendingEmail) {
      return res
        .status(403)
        .json({ success: false, error: "No pending Email session" });
    }

    const { user_id } = req.session.pendingEmail;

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
       FROM users WHERE email = ? AND user_id=?`,
      [email, user_id],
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
      [user.user_id, code, "email_verification", false],
    );

    if (user_email_verification.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid Or Expired Code.",
      });
    }

    //Query to UPDATE email verification status
    const email_Status_query = `
            UPDATE users SET email_verified = ?  WHERE user_id = ?
        `;

    const [user_email_Status] = await pool.execute(email_Status_query, [
      true,
      user_email_verification[0].user_id,
    ]);

    if (user_email_Status.affectedRows === 0) {
      return res.status(400).json({
        success: false,
        error: "Failed to update the email verification status.",
      });
    }

    // ==============================
    // 4. Clear OTP codes after verification
    // ==============================

    const email_Delete_query = `
            DELETE FROM user_tokens WHERE user_id=? AND  token_type =?
        `;

    const [user_email_Delete] = await pool.execute(email_Delete_query, [
      user.user_id,
      "email_verification",
    ]);

    if (user_email_Delete.affectedRows === 0) {
      return res.status(400).json({
        success: false,
        error: "Failed to delete the old codes.",
      });
    }

    // Destroy the pending session
    delete req.session.pendingEmail;

    return res.status(200).json({
      success: true,
      message: "Your email is successfully verified.",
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
 * @desc Handles user Email Verification
 *  - Resend Email Verification OTP Code
 * @route POST /api/auth/user/email_verify_resend
 */

export const email_Verification_Resend_Controller = async (req, res, next) => {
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
        "email_verification",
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
      email_Verification_Service(email, email_OTP);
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
