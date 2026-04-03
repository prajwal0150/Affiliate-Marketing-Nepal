import { pool } from "../../database/Database.js";
import fs from "fs";
import path from "path";

/**
 * @desc Create a new subscription plan (Admin)
 * @route POST /api/auth/admin/subscriptions/plans
 */
export const create_Subscription_Plan_Controller = async (req, res, next) => {
  try {
    const { name, description, price_monthly, price_quarterly, price_yearly, features, plan_limits, discount_percent } = req.body;

    const [result] = await pool.execute(
      `INSERT INTO subscription_plans 
       (name, description, price_monthly, price_quarterly, price_yearly, features, plan_limits, discount_percent) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, description || null, price_monthly, price_quarterly || null, price_yearly, JSON.stringify(features || []), JSON.stringify(plan_limits || {}), discount_percent || 0]
    );

    return res.status(201).json({
      success: true,
      message: "Subscription plan created successfully.",
      plan_id: result.insertId
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Update a subscription plan (Admin)
 * @route PUT /api/auth/admin/subscriptions/plans/:id
 */
export const update_Subscription_Plan_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, price_monthly, price_quarterly, price_yearly, features, plan_limits, discount_percent, status } = req.body;
    const [result] = await pool.execute(
      `UPDATE subscription_plans SET name=?, description=?, price_monthly=?, price_quarterly=?, price_yearly=?, features=?, plan_limits=?, discount_percent=?, status=? WHERE plan_id=?`,
      [name, description || null, price_monthly, price_quarterly || null, price_yearly, JSON.stringify(features || []), JSON.stringify(plan_limits || {}), discount_percent || 0, status || 'active', id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Plan not found." });
    return res.status(200).json({ success: true, message: "Plan updated successfully." });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Delete a subscription plan (Admin)
 * @route DELETE /api/auth/admin/subscriptions/plans/:id
 */
export const delete_Subscription_Plan_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [result] = await pool.execute(`DELETE FROM subscription_plans WHERE plan_id = ?`, [id]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Plan not found." });
    return res.status(200).json({ success: true, message: "Plan deleted successfully." });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get all subscription plans (Admin and Public)
 * @route GET /api/subscriptions/plans
 */
export const get_All_Subscription_Plans_Controller = async (req, res, next) => {
  try {
    // If not admin, only show active plans
    const isAdmin = req.user?.role === 'admin';
    let query = "SELECT * FROM subscription_plans";
    if (!isAdmin) query += " WHERE status = 'active'";

    const [plans] = await pool.execute(query);

    return res.status(200).json({
      success: true,
      data: plans
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Purchase a subscription plan (Request)
 * @route POST /api/auth/subscriptions/purchase
 */
export const purchase_Subscription_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const { plan_id, billing_cycle, amount_paid, payment_method, contact_email } = req.body;

    // Only affiliates allowed to purchase (Assuming 'customer' or 'vendor' role is affiliate)
    if (req.user.role === 'admin') {
      return res.status(403).json({ success: false, message: "Admins cannot purchase plans." });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: "Payment proof images are required (at least 1, max 2)." });
    }

    const proof_urls = req.files.map(file => {
      const proofPath = file.path.replace(/\\/g, "/");
      return proofPath.split("public")[1];
    });

    await pool.execute(
      `INSERT INTO subscription_requests (user_id, plan_id, billing_cycle, amount_paid, payment_method, payment_proof_images) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_id, plan_id, billing_cycle, amount_paid, payment_method, JSON.stringify(proof_urls)]
    );

    return res.status(200).json({
      success: true,
      message: "Subscription purchase sequence initialized. Your request is now pending administrative verification."
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get all pending subscription requests (Admin)
 * @route GET /api/auth/admin/subscriptions/requests
 */
export const get_All_Subscription_Requests_Controller = async (req, res, next) => {
  try {
    const [requests] = await pool.execute(
      `SELECT sr.*, u.username, u.email, sp.name as plan_name 
       FROM subscription_requests sr
       JOIN users u ON sr.user_id = u.user_id
       JOIN subscription_plans sp ON sr.plan_id = sp.plan_id
       WHERE sr.status = 'pending'
       ORDER BY sr.created_at DESC`
    );

    return res.status(200).json({
      success: true,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Approve or Reject subscription request (Admin)
 * @route PATCH /api/auth/admin/subscriptions/requests/:id
 */
export const approve_Subscription_Request_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, admin_note } = req.body; // 'approved' or 'rejected'

    const [rows] = await pool.execute(
      "SELECT * FROM subscription_requests WHERE request_id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Request not found." });
    }

    const request = rows[0];

    if (status === 'approved') {
      // Calculate expiry date
      const startDate = new Date();
      let expiryDate = new Date();
      if (request.billing_cycle === 'monthly') expiryDate.setMonth(expiryDate.getMonth() + 1);
      else if (request.billing_cycle === 'quarterly') expiryDate.setMonth(expiryDate.getMonth() + 3);
      else if (request.billing_cycle === 'yearly') expiryDate.setFullYear(expiryDate.getFullYear() + 1);

      // Add to user_subscriptions (Upsert logic)
      const [existingSubs] = await pool.execute(
        "SELECT subscription_id FROM user_subscriptions WHERE user_id = ?",
        [request.user_id]
      );

      if (existingSubs.length > 0) {
        await pool.execute(
          "UPDATE user_subscriptions SET plan_id = ?, billing_cycle = ?, amount_paid = ?, start_date = ?, expiry_date = ?, status = 'active' WHERE user_id = ?",
          [request.plan_id, request.billing_cycle, request.amount_paid, startDate, expiryDate, request.user_id]
        );
      } else {
        await pool.execute(
          "INSERT INTO user_subscriptions (user_id, plan_id, billing_cycle, amount_paid, start_date, expiry_date) VALUES (?, ?, ?, ?, ?, ?)",
          [request.user_id, request.plan_id, request.billing_cycle, request.amount_paid, startDate, expiryDate]
        );
      }
    }

    // Update request status
    await pool.execute(
      "UPDATE subscription_requests SET status = ?, admin_note = ? WHERE request_id = ?",
      [status, admin_note || null, id]
    );

    return res.status(200).json({
      success: true,
      message: `Subscription request ${status} successfully.`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get current user's subscription status
 * @route GET /api/auth/subscriptions/me
 */
export const get_My_Subscription_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;

    const [rows] = await pool.execute(
      `SELECT us.*, sp.name as plan_name, sp.features 
       FROM user_subscriptions us
       JOIN subscription_plans sp ON us.plan_id = sp.plan_id
       WHERE us.user_id = ?`,
      [user_id]
    );

    if (rows.length === 0) {
      return res.status(200).json({ success: true, active: false });
    }

    return res.status(200).json({
      success: true,
      active: rows[0].status === 'active' && new Date(rows[0].expiry_date) > new Date(),
      data: rows[0]
    });
  } catch (error) {
    next(error);
  }
};
