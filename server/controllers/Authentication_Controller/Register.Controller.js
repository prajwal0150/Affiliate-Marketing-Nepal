import { pool } from "../../database/Database.js";
import bcrypt from "bcrypt";
import { generate_Six_Digits_OTP } from "../../utils/Generator_Utils.js";
import { email_Verification_Service } from "../../services/Email_Service.js";
import { createNotification } from "../../services/Notification_Service.js";

// Default profile picture for newly registered users
const default_pic = "/public/default.png";

/**
 * @desc Handles user registration
 *  - Validates input
 *  - Checks for duplicate emails
 *  - Hashes password securely
 *  - Inserts user into database
 *  - Generates and sends email verification OTP
 * @route POST /api/auth/user/register
 */

export const register_Controller = async (req, res, next) => {
  try {
    const { username, email, password, confirm_password, gender } = req.body;

    //  BASIC INPUT VALIDATION
    if (!username || !email || !password || !gender || !confirm_password) {
      return res.status(400).json({
        success: false,
        error: "Username, email, password, or gender is missing.",
      });
    }

    // CHECK IF THE PASSWORD MATCHES WITH CONFIRM_PASSWORD
    if (password !== confirm_password) {
      return res.status(400).json({
        success: false,
        error: "Registration failed. Password does not match.",
      });
    }

    // Hash user password with bcrypt to ensure secure storage
    const hash_password = await bcrypt.hash(password, 10);

    // CHECK IF EMAIL IS ALREADY REGISTERED

    const check_query = `SELECT email FROM users WHERE email = ?`;
    const [check_row] = await pool.execute(check_query, [email]);

    // If the email already exists, return error
    if (check_row.length > 0) {
      return res.status(400).json({
        success: false,
        error: "Registration failed. Email already registered.",
      });
    }

    // INSERT NEW USER INTO DATABASE

    const Reg_query = `
      INSERT INTO users (username, role, email, password, gender)
      VALUES (?, ?, ?, ?, ?)
    `;

    const [reg_row] = await pool.execute(Reg_query, [
      username,
      "affiliate",
      email,
      hash_password,
      gender,
    ]);

    // If user registration fails for any reason
    if (reg_row.affectedRows === 0) {
      return res.status(400).json({
        success: false,
        error: "Failed to register. Please try again later.",
      });
    }

    // Retrieve the newly registered user's ID
    const user_id = reg_row.insertId;

    // Set default profile parameters in user_profile_page with unique slug
    const safeBase = username.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "user";
    const uniqueSlug = `${safeBase}-${Math.floor(1000 + Math.random() * 9000)}`;

    const Profile_query = `
      INSERT INTO user_profile_page (user_id, slug, profile_pic) VALUES (?, ?, ?)
    `;
    await pool.execute(Profile_query, [user_id, uniqueSlug, default_pic]);

    // Create a temporary session for pending email verification
    req.session.pendingEmail = {
      user_id: user_id,
      createdAt: Date.now(),
    };

    //  GENERATE EMAIL VERIFICATION OTP

    // Generate a 6-digit OTP and set 2-minute expiry
    const email_OTP = generate_Six_Digits_OTP();
    const email_OTP_Expires = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes

    //  STORE OTP IN DATABASE

    if (email_OTP) {
      const Reg_Email_Verfi_query = `
        INSERT INTO user_tokens (user_id, token, token_type, expires_at, used)
        VALUES (?, ?, ?, ?, ?)
      `;

      const [Red_Email_Verifi_row] = await pool.execute(Reg_Email_Verfi_query, [
        user_id,
        email_OTP,
        "email_verification",
        email_OTP_Expires,
        false,
      ]);

      // If OTP insert fails, still proceed but notify user
      if (Red_Email_Verifi_row.affectedRows === 0) {
        return res.status(400).json({
          success: false,
          error:
            "Registration successful, but failed to send email verification!",
        });
      }

      //  SEND EMAIL VERIFICATION (ASYNC)

      // Send the OTP via email — non-blocking (no await)
      email_Verification_Service(email, email_OTP);
    }

    // Onboarding Notification
    await createNotification({
      user_id: user_id,
      title: "Welcome to Freedom Bazaar 🎉",
      description: "Welcome to Freedom Bazaar — your best choice for shopping.",
      icon: "fa-regular fa-handshake",
      type: "system",
    });

    //  SUCCESS RESPONSE

    return res.status(200).json({
      success: true,
      message:
        "Registration successful. Please check your email to verify your account.",
    });
  } catch (err) {
    // ========================================================
    //  GLOBAL ERROR HANDLER
    // ========================================================
    // Pass unexpected errors to centralized error middleware
    next(err);
  }
};
