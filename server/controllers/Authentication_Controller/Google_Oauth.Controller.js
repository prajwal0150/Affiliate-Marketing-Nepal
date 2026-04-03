import { pool } from "../../database/Database.js";
import { generate_Six_Digits_OTP } from "../../utils/Generator_Utils.js";
import { Login_2FA_Service } from "../../services/Email_Service.js";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { createNotification } from "../../services/Notification_Service.js";
import { UAParser } from "ua-parser-js";

// Get __dirname equivalent in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const account_status_page_path = join(
  __dirname,
  "..",
  "..",
  "client",
  "html",
  "views",
  "status",
  "account_status.ejs",
);

export const google_Oauth_Controller = async (req, res, next) => {
  try {
    // The authentication middleware will destroy the sessions when session_version is > 0, so we reset 0 in login.
    await pool.execute(`UPDATE users SET session_version=? WHERE user_id =? `, [
      0,
      req.user.user_id,
    ]);

    // -----  Save User IP + Device Info -----
    const user_agent = req.headers["user-agent"];
    const ip_address =
      req.headers["x-forwarded-for"] || req.socket.remoteAddress;

    await pool.execute(
      `UPDATE sessions 
           SET user_agent=?, ip_address=?, user_id=? 
           WHERE id=?`,
      [user_agent, ip_address, req.user.user_id, req.session.id],
    );

    const [row] = await pool.execute(
      `SELECT user_id, is_2fa_enabled, method, email FROM users WHERE user_id =? `,
      [req.user.user_id],
    );

    const user = row[0];

    if (user.is_2fa_enabled) {
      // Create a temporary session for pending 2FA
      req.session.pending2FA = {
        user_id: req.user.user_id,
        createdAt: Date.now(),
      };

      if (user.method == "app") {
        return res.redirect("/login?rotcaf=true&dohtem=app");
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
          return res.render(account_status_page_path, {
            userData: {
              account_status: "null",
              lock_reason:
                "We encountered an unexpected error while processing your request. Please try again later.",
            },
          });
        }

        //Send OTP code to user via email
        Login_2FA_Service(user.email, two_fa_OTP);

        return res.redirect(
          `${process.env.CLIENT_URL}/login?rotcaf=true&dohtem="email"`,
        );
      } else {
        return res.render(account_status_page_path, {
          userData: {
            account_status: "null",
            lock_reason:
              "We encountered an unexpected error while processing your request. Please try again later.",
          },
        });
      }
    }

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
      user_id: req.user.user_id,
      title: "New Login Detected",
      description: `New login from ${deviceInfo}`,
      icon: "fa-solid fa-user-shield",
      type: "security",
    });

    req.session.user = {
      user_id: req.user.user_id,
      email: req.user.email,
      username: req.user.username,
      profile_pic: req.user.profile_pic,
      slug: req.user.slug,
      role: req.user.role,
      sessionVersion: req.user.session_version,
    };

    req.session.save();

    res.redirect(`${process.env.CLIENT_URL}/dashboard/client`);
  } catch (err) {
    // ========================================================
    // 6. GLOBAL ERROR HANDLER
    // ========================================================
    // Pass unexpected errors to centralized error middleware
    next(err);
  }
};
