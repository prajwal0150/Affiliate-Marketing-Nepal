import { pool } from "../../database/Database.js";
import fs from "fs";
import path from "path";

/**
 * @desc Get all banners
 * @route GET /api/banners
 * @access Public
 */
export const get_All_Banners_Controller = async (req, res, next) => {
  try {
    const { status } = req.query; // 'active', 'inactive', 'all'
    let query = "SELECT * FROM website_ads_banners";
    let params = [];

    if (status && status !== 'all') {
      query += " WHERE status = ?";
      params.push(status);
    }

    query += " ORDER BY display_order ASC, created_at DESC";

    const [banners] = await pool.execute(query, params);

    return res.status(200).json({
      success: true,
      data: banners
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Create a new banner (Admin)
 * @route POST /api/auth/admin/banners
 * @access Private (Admin)
 */
export const create_Banner_Controller = async (req, res, next) => {
  try {
    const { title, text_content, button_text, button_link, display_order, status } = req.body;
    
    let image_url = null;
    if (req.file) {
      const filePath = req.file.path.replace(/\\/g, "/");
      image_url = filePath.split("public")[1];
    }

    const [result] = await pool.execute(
      `INSERT INTO website_ads_banners (title, text_content, image_url, button_text, button_link, display_order, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, text_content || null, image_url, button_text || null, button_link || null, display_order || 0, status || 'active']
    );

    return res.status(201).json({
      success: true,
      message: "Banner created successfully.",
      banner_id: result.insertId
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Update a banner (Admin)
 * @route PUT /api/auth/admin/banners/:id
 * @access Private (Admin)
 */
export const update_Banner_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, text_content, button_text, button_link, display_order, status } = req.body;

    // Get existing banner to check for old image
    const [existing] = await pool.execute("SELECT image_url FROM website_ads_banners WHERE banner_id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "Banner not found." });
    }

    let image_url = existing[0].image_url;

    if (req.file) {
      // Delete old image if exists
      if (image_url) {
        const oldPath = path.join(process.cwd(), "server", "uploads", "public", image_url);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      const filePath = req.file.path.replace(/\\/g, "/");
      image_url = filePath.split("public")[1];
    }

    await pool.execute(
      `UPDATE website_ads_banners SET title=?, text_content=?, image_url=?, button_text=?, button_link=?, display_order=?, status=? WHERE banner_id=?`,
      [title, text_content || null, image_url, button_text || null, button_link || null, display_order || 0, status || 'active', id]
    );

    return res.status(200).json({
      success: true,
      message: "Banner updated successfully."
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Delete a banner (Admin)
 * @route DELETE /api/auth/admin/banners/:id
 * @access Private (Admin)
 */
export const delete_Banner_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Get existing banner to delete image file
    const [existing] = await pool.execute("SELECT image_url FROM website_ads_banners WHERE banner_id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: "Banner not found." });
    }

    if (existing[0].image_url) {
      const oldPath = path.join(process.cwd(), "server", "uploads", "public", existing[0].image_url);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    await pool.execute("DELETE FROM website_ads_banners WHERE banner_id = ?", [id]);

    return res.status(200).json({
      success: true,
      message: "Banner deleted successfully."
    });
  } catch (error) {
    next(error);
  }
};
