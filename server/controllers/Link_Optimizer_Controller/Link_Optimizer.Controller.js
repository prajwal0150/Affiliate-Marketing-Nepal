import { pool } from "../../database/Database.js";
import { generate_Short_Id } from "../../utils/Generator_Utils.js";

/**
 * @desc Shorten a URL
 * @route POST /api/auth/links/shorten
 * @access Private
 */
export const shorten_URL_Controller = async (req, res, next) => {
  try {
    if (!req.body) {
      return res.status(400).json({ success: false, message: "Request body is missing" });
    }
    const { original_url } = req.body;
    const user_id = req.user.user_id;

    // Optional: Check if user already shortened this URL to reuse token
    const [existing] = await pool.execute(
      "SELECT short_token FROM url_shortener WHERE user_id = ? AND original_url = ?",
      [user_id, original_url]
    );

    if (existing.length > 0) {
      return res.status(200).json({
        success: true,
        short_token: existing[0].short_token,
        short_url: `${req.protocol}://${req.get('host')}/l/${existing[0].short_token}`
      });
    }

    // Generate unique token
    let short_token;
    let isUnique = false;
    while (!isUnique) {
      short_token = generate_Short_Id(6);
      const [tokenCheck] = await pool.execute(
        "SELECT id FROM url_shortener WHERE short_token = ?",
        [short_token]
      );
      if (tokenCheck.length === 0) isUnique = true;
    }

    await pool.execute(
      "INSERT INTO url_shortener (user_id, original_url, short_token) VALUES (?, ?, ?)",
      [user_id, original_url, short_token]
    );

    return res.status(201).json({
      success: true,
      message: "URL shortened successfully.",
      short_token,
      short_url: `${req.protocol}://${req.get('host')}/l/${short_token}`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get all shortened links for the current user
 * @route GET /api/auth/links/my-links
 * @access Private
 */
export const get_My_Short_Links_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const [links] = await pool.execute(
      "SELECT * FROM url_shortener WHERE user_id = ? ORDER BY created_at DESC",
      [user_id]
    );

    return res.status(200).json({
      success: true,
      data: links
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Redirect to original URL and track click
 * @route GET /l/:token
 * @access Public
 */
export const redirect_Short_URL_Controller = async (req, res, next) => {
  try {
    const { token } = req.params;

    const [rows] = await pool.execute(
      "SELECT original_url FROM url_shortener WHERE short_token = ?",
      [token]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Short link not found." });
    }

    // Track click asynchronously (don't block redirect)
    pool.execute(
      "UPDATE url_shortener SET clicks = clicks + 1 WHERE short_token = ?",
      [token]
    ).catch(err => console.error("Redirect tracking error:", err));

    let originalUrl = rows[0].original_url;

    // Ensure protocol
    if (!/^https?:\/\//i.test(originalUrl)) {
      originalUrl = `https://${originalUrl}`;
    }

    return res.redirect(originalUrl);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get original URL from short token (for client-side redirect)
 * @route GET /api/public/l/:token
 */
export const get_Link_Info_Controller = async (req, res, next) => {
  try {
    const { token } = req.params;

    const [rows] = await pool.execute(
      "SELECT id, original_url FROM url_shortener WHERE short_token = ?",
      [token]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Link not found" });
    }

    let originalUrl = rows[0].original_url;
    if (!/^https?:\/\//i.test(originalUrl)) {
      originalUrl = `https://${originalUrl}`;
    }

    // Track click (optional, can be done here or in a separate call)
    await pool.execute(
      "UPDATE url_shortener SET clicks = clicks + 1 WHERE short_token = ?",
      [token]
    ).catch(err => console.error("Click tracking error:", err));

    return res.status(200).json({
      success: true,
      data: {
        original_url: originalUrl
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Delete a shortened link
 * @route DELETE /api/auth/links/:id
 * @access Private
 */
export const delete_Short_Link_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;

    const [result] = await pool.execute(
      "DELETE FROM url_shortener WHERE id = ? AND user_id = ?",
      [id, user_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Link not found or access denied." });
    }

    return res.status(200).json({ success: true, message: "Link deleted successfully." });
  } catch (error) {
    next(error);
  }
};
