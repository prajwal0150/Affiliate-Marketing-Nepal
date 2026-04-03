import { pool } from "../../database/Database.js";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import fs from "fs";

/**
 * @desc Get all products owned by current user (Direct products)
 * @route GET /api/auth/products/my-products
 */
export const get_My_Products_Controller = async (req, res, next) => {
  try {
    const userId = req.user.user_id;

    const [rows] = await pool.execute(
      `SELECT p.*, GROUP_CONCAT(m.url) as images 
       FROM products p 
       LEFT JOIN media m ON p.product_id = m.product_id 
       WHERE p.user_id = ? 
       GROUP BY p.product_id 
       ORDER BY p.created_at DESC`,
      [userId]
    );

    // Parse images string to array
    const data = rows.map(row => ({
      ...row,
      images: row.images ? row.images.split(',') : []
    }));

    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Create a new product (Direct product)
 * @route POST /api/auth/products
 */
export const create_Product_Controller = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { name, description, price, discount, stock, status, tags } = req.body;
    const userId = req.user.user_id;

    // 1. Insert product
    const [productResult] = await connection.execute(
      `INSERT INTO products (user_id, name, description, price, discount, stock, status, tags) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId, 
        name, 
        description || null, 
        price, 
        discount || 0, 
        stock || 0, 
        status || 'active', 
        JSON.stringify(tags || [])
      ]
    );

    const productId = productResult.insertId;

    // 2. Insert media if exists
    if (req.file) {
      const context = req.query.context || "others";
      const folder = context === "shop" ? "shop_products" : "products";
      const imageUrl = `/${folder}/${req.file.filename}`;
      
      await connection.execute(
        "INSERT INTO media (product_id, url) VALUES (?, ?)",
        [productId, imageUrl]
      );
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      productId
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

/**
 * @desc Update a product
 * @route PATCH /api/auth/products/:id
 */
export const update_Product_Controller = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const { name, description, price, discount, stock, status, tags } = req.body;
    const userId = req.user.user_id;

    // Verify ownership
    const [check] = await connection.execute(
      "SELECT product_id FROM products WHERE product_id = ? AND user_id = ?",
      [id, userId]
    );

    if (check.length === 0) {
      return res.status(403).json({ success: false, message: "Unauthorized or product not found" });
    }

    // Update product
    await connection.execute(
      `UPDATE products 
       SET name = ?, description = ?, price = ?, discount = ?, stock = ?, status = ?, tags = ? 
       WHERE product_id = ?`,
      [
        name, 
        description || null, 
        price, 
        discount || 0, 
        stock || 0, 
        status || 'active', 
        JSON.stringify(tags || []), 
        id
      ]
    );

    // Update media if new file uploaded
    if (req.file) {
      const context = req.query.context || "others";
      const folder = context === "shop" ? "shop_products" : "products";
      const imageUrl = `/${folder}/${req.file.filename}`;
      
      // Delete old media (simple version: one image per product)
      const [oldMedia] = await connection.execute("SELECT url FROM media WHERE product_id = ?", [id]);
      
      // Upsert
      if (oldMedia.length > 0) {
        await connection.execute("UPDATE media SET url = ? WHERE product_id = ?", [imageUrl, id]);
      } else {
        await connection.execute("INSERT INTO media (product_id, url) VALUES (?, ?)", [id, imageUrl]);
      }
    }

    await connection.commit();

    return res.status(200).json({ success: true, message: "Product updated successfully" });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

/**
 * @desc Delete a product
 * @route DELETE /api/auth/products/:id
 */
export const delete_Product_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;

    const [result] = await pool.execute(
      "DELETE FROM products WHERE product_id = ? AND user_id = ?",
      [id, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Product not found or unauthorized" });
    }

    return res.status(200).json({ success: true, message: "Product deleted" });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get public products for a user by slug
 * @route GET /api/profile/:slug/products
 */
export const get_Profile_Products_Controller = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const [rows] = await pool.execute(
      `SELECT p.product_id, p.name, p.description, p.price, p.discount, p.stock, 
              GROUP_CONCAT(m.url) as images 
       FROM products p 
       JOIN user_profile_page up ON p.user_id = up.user_id 
       LEFT JOIN media m ON p.product_id = m.product_id 
       WHERE up.slug = ? AND p.status = 'active' 
       GROUP BY p.product_id 
       ORDER BY p.created_at DESC`,
      [slug]
    );

    const data = rows.map(row => ({
      ...row,
      images: row.images ? row.images.split(',') : []
    }));

    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get single product details (Public)
 * @route GET /api/public/product/:id
 */
export const get_Product_Details_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.execute(
      `SELECT p.product_id, p.name, p.description, p.price, p.discount, p.stock, p.user_id, p.status, p.created_at,
              GROUP_CONCAT(m.url) as images, u.username, up.slug as user_slug, up.profile_pic
       FROM products p
       JOIN users u ON p.user_id = u.user_id
       JOIN user_profile_page up ON u.user_id = up.user_id
       LEFT JOIN media m ON p.product_id = m.product_id
       WHERE p.product_id = ? AND p.status = 'active'
       GROUP BY p.product_id`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const row = rows[0];
    return res.status(200).json({ 
      success: true, 
      data: {
        ...row,
        images: row.images ? row.images.split(',') : []
      }
    });
  } catch (error) {
    next(error);
  }
};
