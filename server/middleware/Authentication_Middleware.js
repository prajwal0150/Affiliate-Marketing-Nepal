// middleware/auth.js
import { pool } from "../database/Database.js";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

// Get __dirname equivalent in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const requireAuth = async (req, res, next) => {
  // 1. Check if session exists and has user info
  if (!req.session || !req.session.user) {
    return res.status(401).json({
      success: false,
      message: "Not authenticated",
      redirect: "/login",
    });
  }

  const sessionUserId = req.session.user.user_id;
  const sessionVersion = req.session.user.sessionVersion || 0;

  try {
    const [rows] = await pool.query(
      `SELECT 
         u.user_id,
         u.username,
         p.profile_pic,
         p.slug,
         u.gender,
         u.lock_reason,
         u.email,
         u.role,
         u.status,
         u.status_until,
         u.session_version
       FROM users u
       LEFT JOIN user_profile_page p ON u.user_id = p.user_id
       WHERE u.user_id = ? 
       LIMIT 1`,
      [sessionUserId],
    );

    const user = rows[0];

    // 2. User not found or account not active
    if (!user) {
      req.session.destroy(); // kill the invalid session
      return res.status(401).json({
        success: false,
        message: "Account no longer exists.",
        redirect: "/login",
      });
    }

    // 3. Check temporary suspension/ban with expiry or explicit non-active status
    if (user.status !== "active" || (user.status_until && new Date(user.status_until) > new Date())) {
      const isTemporary = user.status_until && new Date(user.status_until) > new Date();
      req.session.destroy();
      return res.status(403).json({
        success: false,
        message: isTemporary 
          ? `Account ${user.status} until ${new Date(user.status_until).toLocaleString()}`
          : `Your account is ${user.status}.`,
        accountStatus: {
          status: user.status,
          lock_reason: user.lock_reason,
          status_until: user.status_until,
        }
      });
    }

    // 4. Session invalidation on password change / "logout all devices"
    if (user.session_version > sessionVersion) {
      req.session.destroy();
      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again.",
        redirect: "/login",
      });
    }

    // Everything is valid → attach fresh user data to request
    req.user = {
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      role: user.role,
      gender: user.gender,
      profile_pic: user.profile_pic,
      slug: user.slug,
    };

    // Optional: update last activity
    req.session.lastActivity = Date.now();

    next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const check_client_auth = async (req, res, next) => {
  // 1. Check if session exists and has user info
  if (!req.session || !req.session.user) {
    return res
      .status(200)
      .json({ success: false, message: "Not authenticated", auth: false });
  }

  const sessionUserId = req.session.user.user_id;
  const sessionVersion = req.session.user.sessionVersion || 0;

  try {
    const [rows] = await pool.query(
      `SELECT 
         u.user_id,
         u.username,
         p.profile_pic,
         p.slug,
         u.gender,
         u.lock_reason,
         u.email,
         u.role,
         u.status,
         u.status_until,
         u.session_version
       FROM users u
       LEFT JOIN user_profile_page p ON u.user_id = p.user_id
       WHERE u.user_id = ? 
       LIMIT 1`,
      [sessionUserId],
    );

    const user = rows[0];

    // 2. User not found or account not active
    if (!user) {
      req.session.destroy(); // kill the invalid session
      return res.status(200).json({
        success: false,
        message: "Not authenticated",
        auth: false,
        status: user.status,
        status_until: user.status_until,
      });
    }

    // 3. Check temporary suspension/ban with expiry
    if (user.status !== "active" || (user.status_until && new Date(user.status_until) > new Date())) {
      req.session.destroy();
      return res.status(403).json({
        success: false,
        message: `Account ${user.status}`,
        auth: false,
        accountStatus: {
          status: user.status,
          lock_reason: user.lock_reason,
          status_until: user.status_until,
        }
      });
    }

    // 4. Session invalidation on password change / "logout all devices"
    if (user.session_version > sessionVersion) {
      req.session.destroy();
      return res.status(200).json({
        success: false,
        message: "Session expired",
        auth: false,
        status: user.status,
        status_until: user.status_until,
      });
    }

    // 5. Check if user is affiliate
    if (user.role !== "affiliate") {
      req.session.destroy();
      return res.status(200).json({
        success: false,
        message: "Not authenticated",
        auth: false,
        status: user.status,
        status_until: user.status_until,
      });
    }

    // Everything is valid → attach fresh user data to request
    const userData = {
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      role: user.role,
      gender: user.gender,
      profile_pic: user.profile_pic,
      slug: user.slug,
    };

    // Optional: update last activity
    req.session.lastActivity = Date.now();

    return res
      .status(200)
      .json({ success: true, message: "Authenticated", auth: true, userData });
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, message: "Server error", auth: false });
  }
};

export const check_admin_auth = async (req, res, next) => {
  // 1. Check if session exists and has user info
  if (!req.session || !req.session.user) {
    return res
      .status(200)
      .json({ success: false, message: "Not authenticated", auth: false });
  }

  const sessionUserId = req.session.user.user_id;
  const sessionVersion = req.session.user.sessionVersion || 0;

  try {
    const [rows] = await pool.query(
      `SELECT 
         u.user_id,
         u.username,
         p.profile_pic,
         p.slug,
         u.gender,
         u.lock_reason,
         u.email,
         u.role,
         u.status,
         u.status_until,
         u.session_version
       FROM users u
       LEFT JOIN user_profile_page p ON u.user_id = p.user_id
       WHERE u.user_id = ? 
       LIMIT 1`,
      [sessionUserId],
    );

    const user = rows[0];

    // 2. User not found or account not active
    if (!user) {
      req.session.destroy(); // kill the invalid session
      return res.status(200).json({
        success: false,
        message: "Not authenticated",
        auth: false,
        status: user.status,
        status_until: user.status_until,
      });
    }

    // 3. Check temporary suspension/ban with expiry
    if (user.status !== "active" || (user.status_until && new Date(user.status_until) > new Date())) {
      req.session.destroy();
      return res.status(403).json({
        success: false,
        message: `Account ${user.status}`,
        auth: false,
        accountStatus: {
          status: user.status,
          lock_reason: user.lock_reason,
          status_until: user.status_until,
        }
      });
    }

    // 4. Session invalidation on password change / "logout all devices"
    if (user.session_version > sessionVersion) {
      req.session.destroy();
      return res.status(200).json({
        success: false,
        message: "Session expired",
        auth: false,
        status: user.status,
        status_until: user.status_until,
      });
    }

    // 5. Check if user is admin
    if (user.role !== "admin") {
      req.session.destroy();
      return res.status(200).json({
        success: false,
        message: "Not authenticated",
        auth: false,
        status: user.status,
        status_until: user.status_until,
      });
    }

    // Everything is valid → attach fresh user data to request
    const userData = {
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      role: user.role,
      gender: user.gender,
      profile_pic: user.profile_pic,
      slug: user.slug,
    };

    // Optional: update last activity
    req.session.lastActivity = Date.now();

    return res
      .status(200)
      .json({ success: true, message: "Authenticated", auth: true, userData });
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, message: "Server error", auth: false });
  }
};

export const check_Auth = async (req, res, next) => {
  // 1. Check if session exists and has user info
  if (!req.session || !req.session.user) {
    return res
      .status(401)
      .json({ success: false, message: "Not authenticated" });
  }

  const sessionUserId = req.session.user.user_id;
  const sessionVersion = req.session.user.sessionVersion || 0;

  try {
    const [rows] = await pool.query(
      `SELECT 
         u.user_id,
         u.username,
         p.profile_pic,
         p.slug,
         u.lock_reason,
         u.email,
         u.gender,
         u.role,
         u.status,
         u.status_until,
         u.session_version
       FROM users u
       LEFT JOIN user_profile_page p ON u.user_id = p.user_id
       WHERE u.user_id = ? 
       LIMIT 1`,
      [sessionUserId],
    );

    const user = rows[0];

    // 2. User not found or account not active
    if (!user) {
      req.session.destroy(); // kill the invalid session
      return res.status(200).json({
        success: true,
        message: "User not found",
      });
    }

    // 3. Check temporary suspension/ban with expiry or explicit non-active status
    if (user.status !== "active" || (user.status_until && new Date(user.status_until) > new Date())) {
      return res.status(403).json({
        success: false,
        message: `Account ${user.status}`,
        accountStatus: {
          status: user.status,
          lock_reason: user.lock_reason,
          status_until: user.status_until,
        }
      });
    }

    // 4. Session invalidation on password change / "logout all devices"
    if (user.session_version > sessionVersion) {
      req.session.destroy();
      return res.status(401).json({
        success: false,
        message: "Session expired",
      });
    }

    // Everything is valid → attach fresh user data to request
    req.user = {
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      role: user.role,
      gender: user.gender,
      profile_pic: user.profile_pic,
      slug: user.slug,
    };

    // Optional: update last activity
    req.session.lastActivity = Date.now();

    next();
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const check_general_auth = async (req, res, next) => {
  // 1. Check if session exists and has user info
  if (!req.session || !req.session.user) {
    return res
      .status(200)
      .json({ success: false, message: "Not authenticated", auth: false });
  }

  const sessionUserId = req.session.user.user_id;
  const sessionVersion = req.session.user.sessionVersion || 0;

  try {
    const [rows] = await pool.query(
      `SELECT 
         u.user_id,
         u.username,
         p.profile_pic,
         p.slug,
         u.gender,
         u.lock_reason,
         u.email,
         u.role,
         u.status,
         u.status_until,
         u.session_version
       FROM users u
       LEFT JOIN user_profile_page p ON u.user_id = p.user_id
       WHERE u.user_id = ? 
       LIMIT 1`,
      [sessionUserId],
    );

    const user = rows[0];

    // 2. User not found or account not active
    if (!user) {
      req.session.destroy(); // kill the invalid session
      return res.status(200).json({
        success: false,
        message: "Not authenticated",
        auth: false,
      });
    }

    // 3. Check temporary suspension/ban with expiry or explicit non-active status
    if (user.status !== "active" || (user.status_until && new Date(user.status_until) > new Date())) {
      req.session.destroy();
      return res.status(403).json({
        success: false,
        message: `Account ${user.status}`,
        auth: false,
        accountStatus: {
          status: user.status,
          lock_reason: user.lock_reason,
          status_until: user.status_until,
        }
      });
    }

    // 4. Session invalidation on password change / "logout all devices"
    if (user.session_version > sessionVersion) {
      req.session.destroy();
      return res.status(200).json({
        success: false,
        message: "Session expired",
        auth: false,
      });
    }

    // Everything is valid (regardless of role)
    const userData = {
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      role: user.role,
      gender: user.gender,
      profile_pic: user.profile_pic,
      slug: user.slug,
    };

    req.session.lastActivity = Date.now();

    return res
      .status(200)
      .json({ success: true, message: "Authenticated", auth: true, userData });
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, message: "Server error", auth: false });
  }
};
