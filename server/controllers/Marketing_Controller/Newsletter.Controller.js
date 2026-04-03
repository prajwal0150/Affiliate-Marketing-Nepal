import { pool } from "../../database/Database.js";

/**
 * @desc Subscribe to newsletter
 * @route POST /api/marketing/subscribe
 * @access Public
 */
export const subscribe_newsletter_Controller = async (req, res, next) => {
  try {
    // Since this is now a private route, req.user must exist
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }

    const user_id = req.user.user_id;
    const email = req.user.email || req.body.email;

    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required." });
    }

    // Check if subscriber exists
    const [existing] = await pool.query(
      "SELECT * FROM newsletter_subscribers WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      if (existing[0].status === "subscribed") {
        return res.status(200).json({ success: true, message: "Already subscribed!" });
      } else {
        // Resubscribe
        await pool.query(
          "UPDATE newsletter_subscribers SET status = 'subscribed', user_id = ?, subscribed_at = CURRENT_TIMESTAMP WHERE email = ?",
          [user_id || existing[0].user_id, email]
        );
        return res.status(200).json({ success: true, message: "Successfully resubscribed!" });
      }
    }

    // New subscription
    await pool.query(
      "INSERT INTO newsletter_subscribers (email, user_id, status) VALUES (?, ?, 'subscribed')",
      [email, user_id]
    );

    res.status(201).json({
      success: true,
      message: "Successfully subscribed to newsletter!",
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Unsubscribe from newsletter
 * @route POST /api/marketing/unsubscribe
 * @access Public (via email) or Private (logged in user)
 */
export const unsubscribe_newsletter_Controller = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user_id = req.user?.user_id;

    if (!email && !user_id) {
      return res.status(400).json({ success: false, message: "Email or user identification is required." });
    }

    let query = "UPDATE newsletter_subscribers SET status = 'unsubscribed', unsubscribed_at = CURRENT_TIMESTAMP WHERE ";
    let params = [];

    if (user_id) {
      query += "user_id = ?";
      params.push(user_id);
    } else {
      query += "email = ?";
      params.push(email);
    }

    const [result] = await pool.query(query, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Subscription not found." });
    }

    res.status(200).json({
      success: true,
      message: "You have been unsubscribed from our newsletter.",
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Get subscription status for the logged-in user
 * @route GET /api/marketing/subscription_status
 * @access Private
 */
export const get_subscription_status_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;

    const [rows] = await pool.query(
      "SELECT status FROM newsletter_subscribers WHERE user_id = ?",
      [user_id]
    );

    if (rows.length === 0) {
      return res.status(200).json({ success: true, status: "not_subscribed" });
    }

    res.status(200).json({
      success: true,
      status: rows[0].status,
    });
  } catch (err) {
    next(err);
  }
};
