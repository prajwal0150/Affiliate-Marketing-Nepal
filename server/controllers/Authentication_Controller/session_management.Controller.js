import { pool } from "../../database/Database.js";
import { createNotification } from "../../services/Notification_Service.js";
import { UAParser } from "ua-parser-js";


/**
 * @desc Handles user Session
 *  - Sends User all sessions
 * @route GET /api/auth/user/get_sessions
 */



export const get_sessions_controller = async (req, res, next) => {

    try {

        const user_id = req.user.user_id;
        if (!user_id) {
            return res.status(401).json({
                success: false,
                error:
                    "User_id Missing.",
            });
        }

        const user_sessions = await pool.execute(`SELECT id,user_agent,ip_address,expires FROM sessions WHERE user_id = ?`, [user_id]);



        //  SUCCESS RESPONSE
        return res.status(200).json({
            success: true,
            data: user_sessions[0],
            current_id: req.session.id,
            message:
                "Req was successful.",
        });
    } catch (err) {
        // ========================================================
        //  GLOBAL ERROR HANDLER
        // ========================================================
        // Pass unexpected errors to centralized error middleware
        next(err);
    }
};




/**
 * @desc Handles user Session Revoke
 *  - Revoke user sessions.
 * @route GET /api/auth/user/revoke_session
 */


export const revoke_session_controller = async (req, res, next) => {
    try {

        const user_id = req.user.user_id;
        const { revoke_id } = req.body;
        if (!user_id || !revoke_id) {
            return res.status(401).json({
                success: false,
                error:
                    "User_id OR Revoke_id Missing.",
            });
        }

        const [result] = await pool.execute(`DELETE FROM sessions WHERE id =?`, [revoke_id]);
        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: "Failed to revoke the session or session not found."
            });
        }
        //  SUCCESS RESPONSE
        return res.status(200).json({
            success: true,
            message:
                "Session was revoked.",
        });
    } catch (err) {
        // ========================================================
        //  GLOBAL ERROR HANDLER
        // ========================================================
        // Pass unexpected errors to centralized error middleware
        next(err);
    }
};






/**
 * @desc Handles user Session Revoke ( Log out from all devices)
 *  - Log out from all devices
 * @route GET /api/auth/user/log_out_from_all
 */

export const revoke_all_controller = async (req, res, next) => {
    try {

        const user_id = req.user.user_id;

        if (!user_id) {
            return res.status(401).json({
                success: false,
                error:
                    "User_id  Missing.",
            });
        }
        //set session version

        const [result_all] = await pool.execute(`DELETE FROM sessions WHERE user_id =?`, [user_id]);
        if (result_all.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: "Failed to revoke sessions or no sessions found."
            });
        }

        // The authentication middleware will destroy the sessions when session_version is > 0.
        await pool.execute(`UPDATE users SET session_version=? WHERE user_id =? `, [1, user_id]);


        req.session.destroy();

        const user_agent = req.headers["user-agent"];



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
            user_id: user_id,
            title: "Session Revoke",
            description: `All sessions were revoked from ${deviceInfo}.`,
            icon: "fa-solid fa-user-shield",
            type: "security"
        });

        //  SUCCESS RESPONSE
        return res.status(200).json({
            success: true,
            message:
                "All sessions have been revoked.",
        });
    } catch (err) {
        // ========================================================
        //  GLOBAL ERROR HANDLER
        // ========================================================
        // Pass unexpected errors to centralized error middleware
        next(err);
    }
};

