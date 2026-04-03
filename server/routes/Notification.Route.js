

import express from "express";
import {
    getNotifications,
    getUnreadCount,
    markNotificationAsSeen,
    deleteNotification,
    deleteAllNotifications,
    markAllNotificationsAsRead
} from '../controllers/Notification_Controller/Notification.Controller.js';

import {
    get_Notifications_Validation,
    delete_Notification_Validation,
    mark_Notification_Seen_Validation
} from "../middleware/Validation_Middleware.js";
import {
    regular_RateLimit, // Regular Rate Limit { 200 req, 5min}
    medium_RateLimit,   // Medium Rate Limit { 20 req, 5min}
} from "../middleware/RateLimit_Middleware.js";


import { verifyCSRF_Middleware } from "../middleware/Csrf_Middleware.js";
import { requireAuth } from "../middleware/Authentication_Middleware.js";

const router = express.Router();


router.get("/auth/notifications",
    regular_RateLimit,
    verifyCSRF_Middleware,
    requireAuth,
    get_Notifications_Validation,
    getNotifications
);


router.get("/auth/notifications/unread-count",
    regular_RateLimit,
    verifyCSRF_Middleware,
    requireAuth,
    getUnreadCount
);


router.patch("/auth/notifications/:id/seen",
    medium_RateLimit,
    verifyCSRF_Middleware,
    requireAuth,
    mark_Notification_Seen_Validation,
    markNotificationAsSeen
);

router.patch("/auth/notifications/mark-all-read",
    medium_RateLimit,
    verifyCSRF_Middleware,
    requireAuth,
    markAllNotificationsAsRead
);


router.delete("/auth/notifications/:id",
    medium_RateLimit,
    verifyCSRF_Middleware,
    requireAuth,
    delete_Notification_Validation,
    deleteNotification
);


router.delete("/auth/notification",
    medium_RateLimit,
    verifyCSRF_Middleware,
    requireAuth,
    deleteAllNotifications);




export default router;