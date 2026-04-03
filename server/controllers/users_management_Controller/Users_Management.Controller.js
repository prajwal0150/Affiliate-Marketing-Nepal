import { pool } from "../../database/Database.js";

import { createNotification } from "../../services/Notification_Service.js";




function sanitizeInput(input) {
    if (typeof input !== 'string') return '';

    return input
        .trim()
        .replace(/[<>"'*/\-=$^:}{;()&+]/g, '') // Note: escape dash
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/^\s+|\s+$/g, '');
}







/**
 * @desc Get All Users Based On Filters (search, status, role, limit, offset)
 * @route GET /api/auth/user/get_all_users
 */
export const get_All_Users_Controller = async (req, res, next) => {
    try {
        let {
            search = "",
            status = "all",
            role = "all",
            limit = 10,
            page = 1
        } = req.query;

        // Convert to numbers
        limit = parseInt(limit) || 10;
        page = parseInt(page) || 1;

        // Pagination offset
        const offset = (page - 1) * limit;

        // Base query
        let query = `
            SELECT 
                u.user_id, u.username, u.email, u.gender, u.role, u.status, p.profile_pic, u.email_verified, u.is_2fa_enabled, u.created_at 
            FROM users u
            LEFT JOIN user_profile_page p ON u.user_id = p.user_id
            WHERE 1=1
        `;
        const values = [];

        // Apply search filter
        if (search && search.trim() !== "") {
            query += ` AND (u.username LIKE ? OR u.email LIKE ?)`;
            values.push(`%${search}%`, `%${search}%`);
        }

        // Apply role filter
        if (role !== "all") {
            query += ` AND u.role = ?`;
            values.push(role);
        }

        // Apply status filter
        if (status !== "all") {
            query += ` AND u.status = ?`;
            values.push(status);
        }

        // Add order + limit + offset
        query += ` ORDER BY u.created_at DESC  LIMIT ${limit} OFFSET ${offset}`;
        
        // Execute main query
        const [rows] = await pool.query(query, values);

        // Count total for pagination
        let countQuery = `SELECT COUNT(*) AS total FROM users u WHERE 1=1`;
        const countValues = [];

        if (search && search.trim() !== "") {
            countQuery += ` AND (u.username LIKE ? OR u.email LIKE ?)`;
            countValues.push(`%${search}%`, `%${search}%`);
        }

        if (role !== "all") {
            countQuery += ` AND u.role = ?`;
            countValues.push(role);
        }

        if (status !== "all") {
            countQuery += ` AND u.status = ?`;
            countValues.push(status);
        }

        const [countRows] = await pool.query(countQuery, countValues);
        const total = countRows[0]?.total || 0;

        res.status(200).json({
            success: true,
            total,
            limit,
            page,
            count: rows.length,
            users: rows,
        });

    } catch (err) {
        // ========================================================
        // GLOBAL ERROR HANDLER
        // ========================================================
        // Pass unexpected errors to centralized error middleware
        next(err);
    }
};

/**
 * @desc Get current authenticated user profile
 * @route GET /api/auth/users/me
 */
export const get_Me_Controller = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Not authenticated" });
        }
        res.status(200).json({
            success: true,
            user: req.user
        });
    } catch (err) {
        next(err);
    }
};



/**
 * @desc Update user status or role
 * @route PUT /api/users/update/:id
 */




export const update_User_Controller = async (req, res, next) => {
    const connection = await pool.getConnection();

    try {
        const { id: target_user_id } = req.params;
        let { status, role, status_until, reason = "N/A", duration } = req.body;

        if (!target_user_id) {
            throw new Error("User ID is required.");
        }

        if (!status && !role && !status_until) {
            throw new Error(
                "At least one field (status, role, or status_until) must be provided."
            );
        }

        await connection.beginTransaction();

        /* ------------------ get target user ------------------ */
        const [targetUserRows] = await connection.query(
            `SELECT user_id, username, role, status FROM users WHERE user_id = ?`,
            [target_user_id]
        );

        if (targetUserRows.length === 0) {
            throw new Error("User not found.");
        }

        const targetUser = targetUserRows[0];

        /* ------------------ auto status_until ------------------ */
        if (status && !status_until) {
            if (duration === "permanent") {
                status_until = null;
            } else {
                const now = new Date();

                switch (status) {
                    case "banned":
                        status_until = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
                        break;
                    case "locked":
                        status_until = new Date(now.getTime() + 15 * 60 * 1000);
                        break;
                    case "suspend":
                        status_until = new Date(now.getTime() + 2 * 60 * 60 * 1000);
                        break;
                    default:
                        status_until = null;
                }
            }
        }

        /* ------------------ build update query ------------------ */
        const updates = [];
        const values = [];

        if (status) {
            updates.push("status = ?");
            values.push(status);
        }

        if (role) {
            updates.push("role = ?");
            values.push(role);
        }

        if (reason) {
            updates.push("lock_reason = ?");
            values.push(sanitizeInput(reason));
        }

        if (status_until !== undefined) {
            updates.push("status_until = ?");
            values.push(status_until);
        }

        values.push(target_user_id);

        const updateQuery = `
            UPDATE users 
            SET ${updates.join(", ")} 
            WHERE user_id = ?
        `;

        const [result] = await connection.query(updateQuery, values);

        if (result.affectedRows === 0) {
            throw new Error("Failed to update user.");
        }


        await connection.commit();
        /* ------------------ notification messages ------------------ */
        const actorId = req.user.user_id;
        const actorName = req.user.username;
        const actorRole = req.user.role;

        const statusText = status
            ? `Status changed from "${targetUser.status}" to "${status}".`
            : "";

        const roleText = role
            ? `Role changed from "${targetUser.role}" to "${role}".`
            : "";

        const untilText = status_until
            ? `Valid until: ${new Date(status_until).toLocaleString()}`
            : "";

        const adminDescription = `
User account (ID: ${target_user_id}, Username: ${targetUser.username}) was updated.
${statusText}  ${roleText}

Reason: ${reason}
${untilText}

Action by ${actorRole} (ID: ${actorId}, Name: ${actorName})
        `.trim();

        const userDescription = `
Your account has been updated by ${actorRole}.

${statusText}
${roleText}

Reason: ${reason}
${untilText}

If you believe this is a mistake, please contact support.
        `.trim();

        /* ------------------ notify admins ------------------ */
        const [admins] = await pool.query(
            `SELECT user_id FROM users WHERE role IN ('admin')`
        );

        for (const admin of admins) {
            await createNotification({
                user_id: admin.user_id,
                title: "User Account Updated",
                description: adminDescription,
                link: "/dashboard/users",
                icon: "fa-solid fa-user-gear",
                type: "profile"
            });
        }

        /* ------------------ notify affected user ------------------ */
        await createNotification({
            user_id: target_user_id,
            title: "Your Account Was Updated",
            description: userDescription,
            link: "/dashboard/settings",
            icon: "fa-solid fa-shield-halved",
            type: "profile"
        });



        res.status(200).json({
            success: true,
            message: "User updated successfully."
        });

    } catch (err) {
        await connection.rollback();
        next(err);
    } finally {
        connection.release();
    }
};


/**
 * @desc Delete logged in user's own account
 * @route DELETE /api/auth/user/delete_me
 */
export const delete_Me_Controller = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;

        const [result] = await pool.query("DELETE FROM users WHERE user_id = ?", [user_id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        // Destroy session after deletion
        req.session.destroy();
        res.clearCookie("U_A_T");

        res.status(200).json({
            success: true,
            message: "Your account has been permanently deleted.",
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc Delete a user by ID
 * @route DELETE /api/users/delete/:id
 */
export const delete_User_Controller = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ success: false, message: "User ID is required." });
        }

        const [result] = await pool.query("DELETE FROM users WHERE user_id = ?", [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        res.status(200).json({
            success: true,
            message: "User deleted successfully.",
        });
    } catch (err) {

        // ========================================================
        // GLOBAL ERROR HANDLER
        // ========================================================
        // Pass unexpected errors to centralized error middleware
        next(err);
    }
};