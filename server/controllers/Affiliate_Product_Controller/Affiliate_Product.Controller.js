import { pool } from "../../database/Database.js";

/**
 * @desc Create a new affiliate external product
 * @route POST /api/auth/affiliate/products
 */
export const create_Affiliate_Product_Controller = async (req, res, next) => {
  try {
    const { 
      product_name, name, 
      product_description, description, 
      product_link, 
      provider_name, 
      product_price, price, 
      is_active 
    } = req.body;

    const finalName = product_name || name;
    const finalDescription = product_description || description;
    const finalPrice = product_price || price;
    const user_id = req.user.user_id;

    let image_url = req.body.image_url || null;
    if (req.file) {
      const filePath = req.file.path.replace(/\\/g, "/");
      image_url = `/${filePath.split("/public/")[1]}`;
    }

    const isActive = is_active === 'true' || is_active === true || is_active === 1;

    const [result] = await pool.execute(
      `INSERT INTO affiliate_external_products 
      (user_id, name, description, product_link, provider_name, price, image_url, status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id,
        finalName,
        finalDescription || null,
        product_link,
        provider_name || null,
        finalPrice || 0,
        image_url,
        isActive ? 'active' : 'inactive'
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Affiliate product created successfully.",
      product_id: result.insertId,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get all active affiliate products (Public/Auth)
 * @route GET /api/affiliate/products
 */
export const get_All_Affiliate_Products_Controller = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;
    const offset = (page - 1) * limit;

    let query = "SELECT * FROM affiliate_external_products WHERE status = 'active'";
    const params = [];

    if (search) {
      query += " AND (name LIKE ? OR provider_name LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit), parseInt(offset));

    const [products] = await pool.execute(query, params);

    const [countResult] = await pool.execute(
      "SELECT COUNT(*) as total FROM affiliate_external_products WHERE status = 'active'" +
      (search ? " AND (name LIKE ? OR provider_name LIKE ?)" : ""),
      search ? [`%${search}%`, `%${search}%`] : []
    );

    return res.status(200).json({
      success: true,
      data: products,
      pagination: {
        total: countResult[0].total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult[0].total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get affiliate products owned by the current user
 * @route GET /api/auth/affiliate/my-products
 */
export const get_My_Affiliate_Products_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const [products] = await pool.execute(
      "SELECT * FROM affiliate_external_products WHERE user_id = ? ORDER BY created_at DESC",
      [user_id]
    );

    return res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Update an affiliate product
 * @route PATCH /api/auth/affiliate/products/:id
 */
export const update_Affiliate_Product_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;
    const updates = { ...req.body };

    // Check ownership
    const [rows] = await pool.execute(
      "SELECT user_id, image_url FROM affiliate_external_products WHERE id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: "Product not found." });
    }

    if (rows[0].user_id !== user_id) {
      return res.status(403).json({ success: false, error: "Access denied." });
    }

    // Handle Image
    if (req.file) {
      const filePath = req.file.path.replace(/\\/g, "/");
      updates.image_url = `/${filePath.split("/public/")[1]}`;
    }

    // Map fields
    const mapping = {
      product_name: 'name',
      name: 'name',
      product_description: 'description',
      description: 'description',
      product_price: 'price',
      price: 'price',
      product_link: 'product_link',
      provider_name: 'provider_name',
      is_active: 'status'
    };

    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      if (mapping[key]) {
        fields.push(`${mapping[key]} = ?`);
        if (key === 'is_active') {
          const isActive = value === 'true' || value === true || value === 1;
          values.push(isActive ? 'active' : 'inactive');
        } else {
          values.push(value);
        }
      } else if (key === 'image_url' || key === 'status') {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({ success: false, error: "No fields to update." });
    }

    values.push(id);
    await pool.execute(
      `UPDATE affiliate_external_products SET ${fields.join(", ")} WHERE id = ?`,
      values
    );

    return res.status(200).json({
      success: true,
      message: "Affiliate product updated successfully.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Delete an affiliate product
 * @route DELETE /api/auth/affiliate/products/:id
 */
export const delete_Affiliate_Product_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;

    const [rows] = await pool.execute(
      "SELECT user_id FROM affiliate_external_products WHERE id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: "Product not found." });
    }

    if (rows[0].user_id !== user_id) {
      return res.status(403).json({ success: false, error: "Access denied." });
    }

    await pool.execute("DELETE FROM affiliate_external_products WHERE id = ?", [id]);

    return res.status(200).json({
      success: true,
      message: "Affiliate product deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Track click on an affiliate product link
 * @route POST /api/affiliate/products/:id/click
 */
export const track_Product_Click_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user_ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    // Verify product exists
    const [rows] = await pool.execute(
      "SELECT id FROM affiliate_external_products WHERE id = ? AND status = 'active'",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: "Product not found or inactive." });
    }

    // Check for recent click from same IP (1-hour cooldown)
    const [existing] = await pool.execute(
      "SELECT click_id FROM affiliate_product_clicks WHERE product_id = ? AND user_ip = ? AND clicked_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)",
      [id, user_ip]
    );

    if (existing.length > 0) {
      return res.status(200).json({ success: true, counted: false, message: "Click already counted recently." });
    }

    // Track click manually in both tables (redundancy check)
    await pool.execute(
      "INSERT INTO affiliate_product_clicks (product_id, user_ip) VALUES (?, ?)",
      [id, user_ip]
    );

    // Contingency: also update the clicks column directly in case trigger fails
    await pool.execute(
      "UPDATE affiliate_external_products SET clicks = clicks + 1 WHERE id = ?",
      [id]
    ).catch(err => console.error("Direct update error:", err));

    return res.status(200).json({
      success: true,
      counted: true,
      message: "Click tracked successfully.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get all active affiliate products for a specific user
 * @route GET /api/affiliate/user-products/:user_id
 */
export const get_User_Affiliate_Products_Controller = async (req, res, next) => {
  try {
    const { user_id } = req.params;

    const [products] = await pool.execute(
      "SELECT * FROM affiliate_external_products WHERE user_id = ? AND status = 'active' ORDER BY created_at DESC",
      [user_id]
    );

    return res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};
