import { pool } from "../database/Database.js";

/**
 * Delete old notifications (older than 1 month) for a single user or all users
 */
export const deleteOldNotifications = async ({
    user_id = null,
    days_old = 30 // Default to 30 days (1 month)
}) => {
    try {
        let sql;
        let params;

        if (user_id) {
            // Delete old notifications for a specific user
            sql = `
                DELETE FROM notifications
                WHERE user_id = ?
                AND created_at < DATE_SUB(NOW(), INTERVAL ? DAY)
            `;
            params = [user_id, days_old];
        } else {
            // Delete old notifications for all users (cleanup job)
            sql = `
                DELETE FROM notifications
                WHERE created_at < DATE_SUB(NOW(), INTERVAL ? DAY)
            `;
            params = [days_old];
        }

        const [result] = await pool.execute(sql, params);

        return {
            success: true,
            deleted_count: result.affectedRows,
            message: `Deleted ${result.affectedRows} old notification(s)`
        };

    } catch (error) {
        console.error("Error deleting old notifications:", error);
        return {
            success: false,
            deleted_count: 0,
            message: "Failed to delete old notifications"
        };
    }
};

/**
 * Create notification for a single user
 */
export const createNotification = async ({
    user_id,
    title,
    description,
    link = null,
    icon = null,
    type = "system",
    source_type = "system",
    source_id = null
}) => {
    if (!user_id || !title || !description) {
        throw new Error("Missing required notification fields");
    }

    const sql = `
        INSERT INTO notifications
        (user_id, title, description, link, icon, type, source_type, source_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await pool.execute(sql, [
        user_id,
        title,
        description,
        link,
        icon,
        type,
        source_type,
        source_id
    ]);

    await deleteOldNotifications({ user_id });

    return result.insertId;
};

/**
 * Create notifications for multiple users (bulk)
 *  Validates user IDs exist before inserting
 */
export const createBulkNotifications = async (
    user_ids = [],
    title,
    description,
    link = null,
    icon = null,
    type = "announcement",
    source_type = "admin",
    source_id = null
) => {
    if (!user_ids || !Array.isArray(user_ids) || user_ids.length === 0) {
        throw new Error("User IDs array is empty or invalid");
    }

    if (!title || !description) {
        throw new Error("Title and description are required");
    }

    // Validate that all user IDs exist in the users table
    const placeholders = user_ids.map(() => "?").join(",");
    const validateSql = `
        SELECT user_id FROM users 
        WHERE user_id IN (${placeholders})
        AND status = 'active'
    `;

    const [existingUsers] = await pool.execute(validateSql, user_ids);
    const existingUserIds = existingUsers.map(u => u.user_id);

    // Find invalid user IDs
    const invalidIds = user_ids.filter(id => !existingUserIds.includes(id));

    if (existingUserIds.length === 0) {
        throw new Error(`None of the provided user IDs exist or are active in the system`);
    }

    if (invalidIds.length > 0) {
        console.warn(`Warning: The following user IDs do not exist or are inactive: ${invalidIds.join(', ')}`);
        console.log(`Proceeding with valid user IDs: ${existingUserIds.join(', ')}`);
    }

    // Create notifications only for valid user IDs
    const values = existingUserIds.map(user_id => ([
        user_id,
        title,
        description,
        link,
        icon,
        type,
        source_type,
        source_id
    ]));

    const sql = `
        INSERT INTO notifications
        (user_id, title, description, link, icon, type, source_type, source_id)
        VALUES ?
    `;

    const [result] = await pool.query(sql, [values]);
    
    return {
        affectedRows: result.affectedRows,
        validUsers: existingUserIds.length,
        invalidUsers: invalidIds.length,
        invalidUserIds: invalidIds
    };
};

/**
 * Create notifications based on user roles (announcement, promotion, etc.)
 *  validates users exist by querying the users table
 */
export const createRoleBasedNotification = async (
    roles = [],
    title,
    description,
    link = null,
    icon = "announcement",
    type = "announcement",
    source_type = "admin",
    source_id = null
) => {
    if (!roles || !Array.isArray(roles) || roles.length === 0) {
        throw new Error("Roles array is required and cannot be empty");
    }

    if (!title || !description) {
        throw new Error("Title and description are required");
    }

    // Fetch active users by role
    const placeholders = roles.map(() => "?").join(",");
    const userSql = `
        SELECT user_id FROM users
        WHERE role IN (${placeholders})
        AND status = 'active'
    `;

    const [users] = await pool.execute(userSql, roles);

    if (!users.length) {
        throw new Error(`No active users found for roles: ${roles.join(', ')}`);
    }

    const values = users.map(u => ([
        u.user_id,
        title,
        description,
        link,
        icon,
        type,
        source_type,
        source_id
    ]));

    const insertSql = `
        INSERT INTO notifications
        (user_id, title, description, link, icon, type, source_type, source_id)
        VALUES ?
    `;

    const [result] = await pool.query(insertSql, [values]);
    
    return {
        affectedRows: result.affectedRows,
        userCount: users.length,
        roles: roles
    };
};

// USAGE EXAMPLES:
// ✔ Single user
// await createNotification({
//     user_id: 5,
//     title: "Order Confirmed",
//     description: "Your order has been confirmed.",
//     link: "/orders/123",
//     icon: "check",
//     type: "order"
// });

// ✔ Bulk users - NOW VALIDATES USER IDS
// const result = await createBulkNotifications(
//     [1, 2, 3],           // user_ids (will check if they exist)
//     "System Maintenance", // title
//     "System will be down tonight at 12 AM.", // description
//     null,                 // link
//     "fa-regular fa-bell", // icon
//     "announcement",       // type
//     "admin",             // source_type
//     admin_id             // source_id
// );
// console.log(`Sent to ${result.validUsers} users, ${result.invalidUsers} invalid`);

// ✔ Role-based announcement
// const result = await createRoleBasedNotification(
//     ["customer"],         // roles
//     "New Feature Launched", // title
//     "Track your orders in real-time.", // description
//     "/features",          // link
//     "announcement",       // icon
//     "announceme