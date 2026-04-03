import { pool } from "../../database/Database.js";

/**
 * @desc    Get notifications (paginated)
 * @route   GET /api/auth/notifications
 * @access  Private
 */
export const getNotifications = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;

        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const limit = Math.min(parseInt(req.query.limit) || 10, 50);
        const offset = (page - 1) * limit;

        // Fetch notifications
        const [notifications] = await pool.execute(
            `
    SELECT
        notification_id,
        title,
        description,
        link,
        icon,
        type,
        is_seen,
        created_at
    FROM notifications
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT ${limit} OFFSET ${offset}
    `,
            [user_id]
        );

        // Total count
        const [[{ total }]] = await pool.execute(
            `
            SELECT COUNT(*) AS total
            FROM notifications
            WHERE user_id = ?
            `,
            [user_id]
        );

        res.status(200).json({
            success: true,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            data: notifications
        });
    } catch (error) {
        next(error);
    }
};


/**
 * @desc    Delete a notification
 * @route   DELETE /api/auth/notifications/:id
 * @access  Private
 */
export const deleteNotification = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const notification_id = req.params.id;

        const [result] = await pool.execute(
            `
            DELETE FROM notifications
            WHERE notification_id = ?
            AND user_id = ?
            `,
            [notification_id, user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification deleted"
        });
    } catch (error) {
        next(error);
    }
};


/**
 * @desc    Delete all notifications
 * @route   DELETE /api/auth/notification
 * @access  Private
 */
export const deleteAllNotifications = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;

        await pool.execute(
            `DELETE FROM notifications WHERE user_id = ?`,
            [user_id]
        );

        res.status(200).json({
            success: true,
            message: "All notifications deleted"
        });
    } catch (error) {
        next(error);
    }
};


/**
 * @desc    Mark notification as seen
 * @route   PATCH /api/auth/notifications/:id/seen
 * @access  Private
 */
export const markNotificationAsSeen = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const notification_id = req.params.id;

        const [result] = await pool.execute(
            `
            UPDATE notifications
            SET is_seen = TRUE
            WHERE notification_id = ?
            AND user_id = ?
            `,
            [notification_id, user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification marked as seen"
        });
    } catch (error) {
        next(error);
    }
};


/**
 * @desc    Get unread notification count
 * @route   GET /api/auth/notifications/unread-count
 * @access  Private
 */
export const getUnreadCount = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;

        const [[{ unread }]] = await pool.execute(
            `
            SELECT COUNT(*) AS unread
            FROM notifications
            WHERE user_id = ?
            AND is_seen = FALSE
            `,
            [user_id]
        );

        res.status(200).json({
            success: true,
            unread
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Mark all notifications as read
 * @route   PATCH /api/auth/notifications/mark-all-read
 * @access  Private
 */
export const markAllNotificationsAsRead = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;

        const [result] = await pool.execute(
            `
            UPDATE notifications
            SET is_seen = TRUE
            WHERE user_id = ?
            AND is_seen = FALSE
            `,
            [user_id]
        );

        res.status(200).json({
            success: true,
            message: "All notifications marked as read",
            updated: result.affectedRows
        });
    } catch (error) {
        next(error);
    }
};
