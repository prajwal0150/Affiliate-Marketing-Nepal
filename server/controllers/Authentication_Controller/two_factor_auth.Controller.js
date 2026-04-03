import { pool } from "../../database/Database.js";
import speakeasy from "speakeasy";
import qrcode from "qrcode";
import { generate_Six_Digits_OTP } from "../../utils/Generator_Utils.js";
import { email_2FA_Service, email_2FA_Disable_Service } from "../../services/Email_Service.js";
import { createNotification } from "../../services/Notification_Service.js";
import { UAParser } from "ua-parser-js";




export const OTP_Setup_Controller = async (req, res, next) => {

    try {


        const { method } = req.body;
        const user_id = req.user.user_id;
        const email = req.user.email;
        let query;
        let values = [];
        let qrdata;

        let isEmail = false;




        // ==============================
        // 1. BASIC INPUT VALIDATION
        // ==============================
        if (!method) {
            return res.status(400).json({
                success: false,
                error: "Method is required.",
            });
        }

        // ==============================
        // 2. Method SELECTION AND 2FA CHECK
        // ==============================

        const [user_data] = await pool.execute(`SELECT is_2fa_enabled FROM users WHERE user_id =?`, [user_id]);
        if (user_data[0].is_2fa_enabled) {
            return res.status(400).json({
                success: false,
                error: "Please disable your current 2FA method first.",
            });
        }


        if (method === "email") {

            isEmail = true;

            const email_OTP = generate_Six_Digits_OTP();
            const email_OTP_Expires = new Date(Date.now() + 2 * 60 * 1000); // 2 mins

            const insertQuery = `
                    INSERT INTO user_tokens (user_id, token, token_type, expires_at, used)
                    VALUES (?, ?, ?, ?, ?)
                  `;
            const [insertResult] = await pool.execute(insertQuery, [
                user_id,
                email_OTP,
                "2fa_setup_verification",
                email_OTP_Expires,
                false,
            ]);

            if (insertResult.affectedRows === 0) {
                return res.status(400).json({
                    success: false,
                    error: "Failed to initiate email 2FA process.",
                });
            }

            //Send OTP code to user via email
            email_2FA_Service(email, email_OTP);

            query = `UPDATE users SET method =? WHERE user_id=?`;
            values.push("email", user_id);


        } else if (method === "app") {

            const secret = speakeasy.generateSecret({
                name: "Freedom Bajar (2FA)",
                length: 20
            });


            // Convert URL → QR (await instead of callback)
            qrdata = await qrcode.toDataURL(secret.otpauth_url);

            // SQL update
            query = `UPDATE users SET method=?, secret=? WHERE user_id=?`;
            values = ["app", secret.base32, user_id];


        } else {
            return res.status(400).json({
                success: false,
                error: "Invalid method! Must be either 'app' or 'email'.",
            });
        }


        const [setup_2fa] = await pool.execute(query, values);
        if (setup_2fa.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                error:
                    "Failed to setup 2FA.",
            });
        }

        // ========================================================
        // 5. SUCCESS RESPONSE
        // ========================================================
        return res.status(200).json({
            success: true,
            qr: qrdata,
            message: isEmail
                ? "We've emailed you a 2FA verification code. Check your inbox to proceed."
                : "Scan the QR code below using your authenticator app to finish setting up 2FA."


        });

    } catch (err) {
        // Global Error will handel the errors
        next(err);
    }
}




export const verify_OTP_Setup_Controller = async (req, res, next) => {

    try {
        const { token, method } = req.body;
        const user_id = req.user.user_id;


        // ==============================
        // 1. BASIC INPUT VALIDATION
        // ==============================
        if (!token || token.length !== 6) {
            return res.status(400).json({
                success: false,
                error: "A valid 6-digit OTP is required.",
            });
        }

        if (!method) {
            return res.status(400).json({
                success: false,
                error: "Method is required.",
            });
        }



        if (method === "app") {

            // ==============================
            // 2. FETCH USER SECRET
            // ==============================
            const [user] = await pool.execute(
                "SELECT secret FROM users WHERE user_id = ?",
                [user_id]
            );

            if (user.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: "User not found.",
                });
            }

            const secret = user[0].secret;

            if (!secret) {
                return res.status(400).json({
                    success: false,
                    error: "2FA is not initialized for this user.",
                });
            }

            // ==============================
            // 3. VERIFY TOTP CODE
            // ==============================
            const isVerified = speakeasy.totp.verify({
                secret: secret,
                encoding: "base32",
                token: token,
                window: 1
            });

            if (!isVerified) {
                return res.status(400).json({
                    success: false,
                    error: "Invalid OTP. Try again.",
                });
            }

            // ==============================
            // 4. MARK 2FA AS ENABLED IN DB
            // ==============================
            await pool.execute(
                "UPDATE users SET is_2fa_enabled = ? WHERE user_id = ?",
                [1, user_id]
            );


        } else if (method === "email") {


            //Query to valid if the token is valid or not
            const email_2FA_verification_query = `
            SELECT user_id,token_type FROM user_tokens WHERE user_id = ? AND token =? AND  token_type =? AND used =? AND expires_at > NOW()
        `

            const [user_email_2FA_verification] = await pool.execute(email_2FA_verification_query, [user_id, token, "2fa_setup_verification", false]);

            if (user_email_2FA_verification.length === 0) {

                return res.status(400).json({
                    success: false,
                    error:
                        "Invalid Or Expired Code.",

                });
            }

            // ==============================
            // 4. MARK 2FA AS ENABLED IN DB
            // ==============================
            await pool.execute(
                "UPDATE users SET is_2fa_enabled = ? WHERE user_id = ?",
                [1, user_id]
            );

        } else {
            return res.status(400).json({
                success: false,
                error:
                    "Failed to verify 2FA.",

            });
        }



        const parser = new UAParser(req.headers["user-agent"]);
        const ua = parser.getResult();
        const deviceName = ua.device.model ? `${ua.device.vendor || ""} ${ua.device.model}`.trim() : "Desktop";
        const browser = ua.browser.name || "Unknown Browser";
        const os = ua.os.name || "Unknown OS";
        const deviceInfo = `${deviceName} • ${browser} on ${os}`;

        // 2FA enabled notification
        await createNotification({
            user_id: user_id,
            title: "Two-Factor Authentication Enabled",
            link: "/dashboard/settings",
            description: `2FA has been enabled on your account from ${deviceInfo}. Keep your account secure.`,
            icon: "fa-solid fa-user-shield",
            type: "security"
        });

        return res.status(200).json({
            success: true,
            message: "2FA verified & enabled successfully!",
        });


    } catch (err) {
        // Global Error will handel the errors
        next(err);
    }
}




export const disable_2FA_REQ_Controller = async (req, res, next) => {

    try {

        const user_id = req.user.user_id;
        const email = req.user.email;

        // 6 - digit OTP and set 2 - minute expiry
        const email_OTP = generate_Six_Digits_OTP();
        const email_OTP_Expires = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes

        // ========================================================
        // 1. STORE OTP IN DATABASE
        // ========================================================
        if (email_OTP) {
            const two_fa_disable_query = `
        INSERT INTO user_tokens (user_id, token, token_type, expires_at, used)
        VALUES (?, ?, ?, ?, ?)
      `;

            const [two_fa_disable_row] = await pool.execute(two_fa_disable_query, [
                user_id,
                email_OTP,
                "2fa_disable",
                email_OTP_Expires,
                false,
            ]);

            // If OTP insert fails, still proceed but notify user
            if (two_fa_disable_row.affectedRows === 0) {
                return res.status(400).json({
                    success: false,
                    error:
                        "failed to send email verification code!",
                });
            }

            // ========================================================
            // 2. SEND EMAIL VERIFICATION (ASYNC)
            // ========================================================
            // Send the OTP via email — non-blocking (no await)
            email_2FA_Disable_Service(email, email_OTP);
        }


        // ========================================================
        // 3. SUCCESS RESPONSE
        // ========================================================
        return res.status(200).json({
            success: true,
            message: "We've emailed you a 2FA Disable verification code. Check your inbox to proceed."
        });

    } catch (err) {
        // ========================================================
        // 4. GLOBAL ERROR HANDLER
        // ========================================================
        // Pass unexpected errors to centralized error middleware
        next(err);
    }
};



export const disable_2FA_Controller = async (req, res, next) => {

    try {
        const { token } = req.body;
        const user_id = req.user.user_id;

        // ==============================
        // 1. BASIC INPUT VALIDATION
        // ==============================
        if (!token || token.length !== 6) {
            return res.status(400).json({
                success: false,
                error: "A valid 6-digit OTP is required.",
            });
        }



        //Query to valid if the token is valid or not
        const email_2FA_verification_query = `
            SELECT user_id,token_type FROM user_tokens WHERE user_id = ? AND token =? AND  token_type =? AND used =? AND expires_at > NOW()
        `

        const [user_email_2FA_verification] = await pool.execute(email_2FA_verification_query, [user_id, token, "2fa_disable", false]);

        if (user_email_2FA_verification.length === 0) {

            return res.status(400).json({
                success: false,
                error:
                    "Invalid Or Expired Code.",

            });
        }

        // ==============================
        // 2. MARK 2FA AS DISABLED IN DB
        // ==============================
        await pool.execute(
            "UPDATE users SET is_2fa_enabled = ?,method=? WHERE user_id = ?",
            [0, null, user_id]
        );



        const parser = new UAParser(req.headers["user-agent"]);
        const ua = parser.getResult();
        const deviceName = ua.device.model ? `${ua.device.vendor || ""} ${ua.device.model}`.trim() : "Desktop";
        const browser = ua.browser.name || "Unknown Browser";
        const os = ua.os.name || "Unknown OS";
        const deviceInfo = `${deviceName} • ${browser} on ${os}`;

        // 2FA disabled notification
        await createNotification({
            user_id: user_id,
            title: "Two-Factor Authentication Disabled",
            link: "/dashboard/settings",
            description: `2FA has been disabled on your account from ${deviceInfo}. If this wasn’t you, secure your account immediately.`,
            icon: "fa-solid fa-shield-virus",
            type: "security"
        });


        return res.status(200).json({
            success: true,
            message: "2FA disabled successfully!",
        });


    } catch (err) {
        // Global Error will handel the errors
        next(err);
    }
}







export const login_2fa_verify_Controller = async (req, res, next) => {

    try {
        const { token, method, rememberMe = false } = req.body;


        // ==============================
        // 1. BASIC INPUT VALIDATION & PENDING TOKEN CHEK
        // ==============================
        if (!token || token.length !== 6) {
            return res.status(400).json({
                success: false,
                error: "A valid 6-digit OTP is required!",
            });
        }

        if (!method) {
            return res.status(400).json({
                success: false,
                error: "Method is required!",
            });
        }

        // Check if a pending 2FA session exists
        if (!req.session.pending2FA) {
            return res.status(403).json({ success: false, error: "No pending 2FA session" });

        }

        const { user_id } = req.session.pending2FA;


        if (method === "app") {

            // ==============================
            // 2. FETCH USER SECRET
            // ==============================
            const [user] = await pool.execute(
                "SELECT secret FROM users WHERE user_id = ?",
                [user_id]
            );

            if (user.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: "User not found.",
                });
            }

            const secret = user[0].secret;

            if (!secret) {
                return res.status(400).json({
                    success: false,
                    error: "2FA is not initialized for this user.",
                });
            }

            // ==============================
            // 3. VERIFY TOTP CODE
            // ==============================
            const isVerified = speakeasy.totp.verify({
                secret: secret,
                encoding: "base32",
                token: token,
                window: 1
            });

            if (!isVerified) {
                return res.status(400).json({
                    success: false,
                    error: "Invalid OTP. Try again.",
                });
            }



        } else if (method === "email") {


            //Query to valid if the token is valid or not
            const email_2FA_verification_query = `
            SELECT user_id,token_type FROM user_tokens WHERE user_id = ? AND token =? AND  token_type =? AND used =? AND expires_at > NOW()
        `

            const [user_email_2FA_verification] = await pool.execute(email_2FA_verification_query, [user_id, token, "2fa_login_verification", false]);

            if (user_email_2FA_verification.length === 0) {

                return res.status(400).json({
                    success: false,
                    error:
                        "Invalid Or Expired Code.",

                });
            }


            // ==============================
            // 4. Clear OTP codes after verification
            // ==============================

            const email_Delete_query = `
            DELETE FROM user_tokens WHERE user_id=? AND  token_type =?
        `

            const [user_email_Delete] = await pool.execute(email_Delete_query, [user_id, "2fa_login_verification"]);

            if (user_email_Delete.affectedRows === 0) {

                return res.status(400).json({
                    success: false,
                    error:
                        "Failed to delete the old codes.",

                });
            }


        } else {
            return res.status(400).json({
                success: false,
                error:
                    "Failed to verify 2FA.",

            });
        }


        // ==============================
        //  FETCH USER DATA
        // ==============================
        const [user_rows] = await pool.execute(
            `SELECT u.user_id, u.username, u.email, p.profile_pic, p.slug, u.session_version, u.password, u.role, u.status, u.status_until, u.email_verified, u.pass_attempts
       FROM users u
       LEFT JOIN user_profile_page p ON u.user_id = p.user_id
       WHERE u.user_id = ?`,
            [user_id]
        );

        if (user_rows.length === 0) {
            return res.status(400).json({
                success: false,
                error: "Invalid email or password.",
            });
        }

        const user = user_rows[0];


        // Destroy the pending session
        delete req.session.pending2FA;

        // console.log("req session before ------>: ", req.session);
        req.session.user = { 
            user_id: user.user_id, 
            username: user.username, 
            profile_pic: user.profile_pic, 
            slug: user.slug,
            email: user.email, 
            role: user.role, 
            sessionVersion: 0 
        };
        req.session.save();


        if (rememberMe) {
            req.session.cookie.maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days in ms
        }

        // console.log("req session after ------>: ", req.session);
        // Store User ip address and device info
        const user_agent = req.headers["user-agent"];
        const ip_address = req.ip;



        await pool.execute(`UPDATE sessions SET user_agent=? , ip_address=?,user_id=?  WHERE id=?`, [user_agent, ip_address, user.user_id, req.session.id]);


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
            type: "security"
        });

        // ==============================
        // 6. SUCCESS RESPONSE
        // ==============================
        return res.status(200).json({
            success: true,
            message: "Login successful.",
            require_email: false,
            require_2fa: false,

        });




    } catch (err) {
        // Global Error will handel the errors
        next(err);
    }
}



