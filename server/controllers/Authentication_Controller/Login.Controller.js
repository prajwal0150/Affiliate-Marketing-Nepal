import { pool } from "../../database/Database.js";
import bcrypt from "bcrypt";
import { generate_Six_Digits_OTP } from "../../utils/Generator_Utils.js";
import {
  email_Verification_Service,
  Login_2FA_Service,
} from "../../services/Email_Service.js";
import { createNotification } from "../../services/Notification_Service.js";
import { UAParser } from "ua-parser-js";

/**
 * @desc Handles user login
 *  - Validates input
 *  - Checks account status and expiry (banned/locked)
 *  - Sends email verification OTP if needed
 *  - Verifies password with attempt tracking
 * @route POST /api/auth/user/login
 */

export const login_Controller = async (req, res, next) => {
  try {
    const { email, password, rememberMe } = req.body;

    // ==============================
    // 1. BASIC INPUT VALIDATION
    // ==============================
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required.",
      });
    }

    // ==============================
    // 2. FETCH USER DATA
    // ==============================
    const [user_rows] = await pool.execute(
      `SELECT u.user_id, u.username, u.email, p.profile_pic, p.slug, u.session_version, u.password, u.role, u.is_2fa_enabled, u.method, u.google_id, u.status, u.status_until, u.email_verified, u.pass_attempts
       FROM users u
       LEFT JOIN user_profile_page p ON u.user_id = p.user_id
       WHERE u.email = ?`,
      [email],
    );

    if (user_rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid email or password.",
      });
    }

    const user = user_rows[0];

    if (user.google_id !== null) {
      return res.status(400).json({
        success: false,
        error:
          "You are logged in with Google. Please use Google Sign-In to login.",
      });
    }
    // ==============================
    // 3. HANDLE ACCOUNT STATUS, CHECK USER LOGIN METHOD AND SESSION VERSION
    // ==============================

    // The authentication middleware will destroy the sessions when session_version is > 0, so we reset 0 in login.
    await pool.execute(`UPDATE users SET session_version=? WHERE user_id =? `, [
      0,
      user.user_id,
    ]);

    if (user.status_until) {
      const now = new Date();
      const statusUntil = new Date(user.status_until);

      if (now > statusUntil) {
        await pool.execute(
          `UPDATE users SET status = ?, status_until = ?, pass_attempts = ? WHERE user_id = ?`,
          ["active", null, 0, user.user_id],
        );
        user.status = "active";
        user.status_until = null;
        user.pass_attempts = 0;
      }
    }

    // Check if account is still locked or banned
    if (user.status !== "active") {
      let remainingTime = null;
      if (user.status_until) {
        const timeDiff = new Date(user.status_until) - new Date();
        if (timeDiff > 0) {
          const minutes = Math.floor(timeDiff / 60000);
          const seconds = Math.floor((timeDiff % 60000) / 1000);
          remainingTime = `${minutes}m ${seconds}s`;
        }
      }

      if (user.status === "banned") {
        return res.status(403).json({
          success: false,
          error: remainingTime
            ? `Your account is banned. Ban expires in ${remainingTime}.`
            : "Your account has been permanently banned. Please contact support.",
        });
      }

      if (user.status === "suspend") {
        return res.status(403).json({
          success: false,
          error: remainingTime
            ? `Your account is suspended. expires in ${remainingTime}.`
            : "Your account has been suspended. Please contact support.",
        });
      }

      if (user.status === "locked") {
        return res.status(403).json({
          success: false,
          error: remainingTime
            ? `Your account is temporarily locked. Try again in ${remainingTime}.`
            : "Your account is locked. Please try again later.",
        });
      }

      return res.status(403).json({
        success: false,
        error: "Your account is not active. Please contact support.",
      });
    }

    // ==============================
    // 4. EMAIL AND 2FA VERIFICATION CHECK
    // ==============================
    if (!user.email_verified) {
      const email_OTP = generate_Six_Digits_OTP();
      const email_OTP_Expires = new Date(Date.now() + 2 * 60 * 1000); // 2 mins

      // Create a temporary session for pending email verification
      req.session.pendingEmail = {
        user_id: user.user_id,
        createdAt: Date.now(),
      };

      const insertQuery = `
        INSERT INTO user_tokens (user_id, token, token_type, expires_at, used)
        VALUES (?, ?, ?, ?, ?)
      `;
      const [insertResult] = await pool.execute(insertQuery, [
        user.user_id,
        email_OTP,
        "email_verification",
        email_OTP_Expires,
        false,
      ]);

      if (insertResult.affectedRows === 0) {
        return res.status(400).json({
          success: false,
          error: "Failed to initiate email verification process.",
        });
      }

      //Send OTP code to user via email
      email_Verification_Service(email, email_OTP);

      return res.status(200).json({
        success: true,
        message:
          "Your email is not verified. Please check your inbox for the verification code.",
        require_email: true,
      });
    }



    // ==============================
    // 5. PASSWORD VALIDATION WITH ATTEMPT CONTROL
    // ==============================

    console.log("login password", password);
    const valid_password = await bcrypt.compare(password, user.password);

    if (!valid_password) {
      const newAttempts = user.pass_attempts + 1;

      // Update attempts
      await pool.execute(
        `UPDATE users SET pass_attempts = ? WHERE user_id = ?`,
        [newAttempts, user.user_id],
      );

      // If attempts reached 5 — lock account for 10 minutes
      if (newAttempts >= 5) {
        const lockUntil = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
        await pool.execute(
          `UPDATE users SET status = ?, status_until = ?, pass_attempts = ? WHERE user_id = ?`,
          ["locked", lockUntil, 0, user.user_id],
        );

        return res.status(403).json({
          success: false,
          error:
            "Too many failed login attempts. Your account is locked for 10 minutes.",
        });
      }

      return res.status(400).json({
        success: false,
        error: `Invalid email or password. Attempts remaining: ${5 - newAttempts}`,
      });
    }

    // Reset failed attempts on successful login
    if (user.pass_attempts > 0) {
      await pool.execute(
        `UPDATE users SET pass_attempts = ? WHERE user_id = ?`,
        [0, user.user_id],
      );
    }

    // ==============================
    // 6. 2FA VERIFICATION CHECK (AFTER PASSWORD)
    // ==============================
    if (user.is_2fa_enabled) {
      req.session.pending2FA = {
        user_id: user.user_id,
        createdAt: Date.now(),
      };

      if (user.method == "app") {
        return res.status(200).json({
          success: true,
          message:
            "2FA Verification Required! Please enter the six-digit code provided by your app.",
          requires2FA: true,
          method: "app",
        });
      } else if (user.method === "email") {
        const two_fa_OTP = generate_Six_Digits_OTP();
        const two_fa_OTP_Expires = new Date(Date.now() + 2 * 60 * 1000); // 2 mins

        const insertQuery = `
          INSERT INTO user_tokens (user_id, token, token_type, expires_at, used)
          VALUES (?, ?, ?, ?, ?)
        `;
        const [insertResult] = await pool.execute(insertQuery, [
          user.user_id,
          two_fa_OTP,
          "2fa_login_verification",
          two_fa_OTP_Expires,
          false,
        ]);

        if (insertResult.affectedRows === 0) {
          return res.status(400).json({
            success: false,
            error: "Failed to initiate 2FA verification process.",
          });
        }

        Login_2FA_Service(email, two_fa_OTP);

        return res.status(200).json({
          success: true,
          message:
            "2FA Verification Required! Please check your inbox for the verification code.",
          requires2FA: true,
          method: "email",
        });
      }
    }

    // console.log("req session before ------>: ", req.session);
    req.session.user = {
      user_id: user.user_id,
      username: user.username,
      profile_pic: user.profile_pic,
      slug: user.slug,
      email: user.email,
      role: user.role,
      sessionVersion: 0,
    };
    req.session.save();

    if (rememberMe) {
      req.session.cookie.maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days in ms
    }

    // console.log("req session after ------>: ", req.session);
    // Store User ip address and device info
    const user_agent = req.headers["user-agent"];
    const ip_address = req.ip;

    await pool.execute(
      `UPDATE sessions SET user_agent=? , ip_address=?,user_id=?  WHERE id=?`,
      [user_agent, ip_address, user.user_id, req.session.id],
    );

    // Parse user-agent
    const parser = new UAParser(user_agent);
    const ua = parser.getResult();

    const deviceName = ua.device.model
      ? `${ua.device.vendor || ""} ${ua.device.model}`.trim()
      : "Desktop";

    const browser = ua.browser.name || "Unknown Browser";
    const os = ua.os.name || "Unknown OS";

    const deviceInfo = `${deviceName} • ${browser} on ${os}`;

    // Notification
    await createNotification({
      user_id: user.user_id,
      title: "New Login Detected",
      description: `New login from ${deviceInfo}`,
      icon: "fa-solid fa-user-shield",
      type: "security",
    });

    // ==============================
    // 6. SUCCESS RESPONSE
    // ==============================
    return res.status(200).json({
      success: true,
      message: "Login successful.",
      require_email: false,
    });
  } catch (err) {
    // ========================================================
    // 7. GLOBAL ERROR HANDLER
    // ========================================================
    // Pass unexpected errors to centralized error middleware
    next(err);
  }
};
