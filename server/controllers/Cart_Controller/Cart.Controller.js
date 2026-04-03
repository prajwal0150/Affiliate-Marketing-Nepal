import { pool } from "../../database/Database.js";

/**
 * @desc Get current user's cart
 * @route GET /api/auth/cart
 * @access Private
 */
export const get_Cart_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;

    const [rows] = await pool.execute(
      `SELECT c.cart_id, c.quantity, p.product_id, p.name, p.price, p.discount, p.stock,
              (SELECT url FROM media WHERE product_id = p.product_id LIMIT 1) as image_url
       FROM carts c
       JOIN products p ON c.product_id = p.product_id
       WHERE c.user_id = ?`,
      [user_id]
    );

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Add item to cart
 * @route POST /api/auth/cart/add
 * @access Private
 */
export const add_To_Cart_Controller = async (req, res, next) => {
  try {
    const { product_id, quantity = 1 } = req.body;
    const user_id = req.user.user_id;

    // Check if product exists and has stock
    const [productRows] = await pool.execute(
      "SELECT stock FROM products WHERE product_id = ?",
      [product_id]
    );

    if (productRows.length === 0) {
      return res.status(404).json({ success: false, error: "Product not found." });
    }

    if (productRows[0].stock < quantity) {
      return res.status(400).json({ success: false, error: "Insufficient stock." });
    }

    // Check if item already in cart
    const [cartRows] = await pool.execute(
      "SELECT cart_id, quantity FROM carts WHERE user_id = ? AND product_id = ?",
      [user_id, product_id]
    );

    if (cartRows.length > 0) {
      // Update quantity
      const newQuantity = cartRows[0].quantity + quantity;
      if (productRows[0].stock < newQuantity) {
        return res.status(400).json({ success: false, error: "Cannot add more. Insufficient stock." });
      }

      await pool.execute(
        "UPDATE carts SET quantity = ? WHERE cart_id = ?",
        [newQuantity, cartRows[0].cart_id]
      );
    } else {
      // Insert new item
      await pool.execute(
        "INSERT INTO carts (user_id, product_id, quantity) VALUES (?, ?, ?)",
        [user_id, product_id, quantity]
      );
    }

    return res.status(200).json({
      success: true,
      message: "Item added to cart.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Update cart item quantity
 * @route PATCH /api/auth/cart/:cart_id
 * @access Private
 */
export const update_Cart_Quantity_Controller = async (req, res, next) => {
  try {
    const { cart_id } = req.params;
    const { quantity } = req.body;
    const user_id = req.user.user_id;

    // Check if cart item belongs to user
    const [cartRows] = await pool.execute(
      "SELECT c.cart_id, p.stock FROM carts c JOIN products p ON c.product_id = p.product_id WHERE c.cart_id = ? AND c.user_id = ?",
      [cart_id, user_id]
    );

    if (cartRows.length === 0) {
      return res.status(404).json({ success: false, error: "Cart item not found." });
    }

    if (cartRows[0].stock < quantity) {
      return res.status(400).json({ success: false, error: "Insufficient stock." });
    }

    await pool.execute(
      "UPDATE carts SET quantity = ? WHERE cart_id = ?",
      [quantity, cart_id]
    );

    return res.status(200).json({
      success: true,
      message: "Cart updated.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Remove item from cart
 * @route DELETE /api/auth/cart/:cart_id
 * @access Private
 */
export const remove_From_Cart_Controller = async (req, res, next) => {
  try {
    const { cart_id } = req.params;
    const user_id = req.user.user_id;

    const [result] = await pool.execute(
      "DELETE FROM carts WHERE cart_id = ? AND user_id = ?",
      [cart_id, user_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: "Cart item not found." });
    }

    return res.status(200).json({
      success: true,
      message: "Item removed from cart.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Clear cart
 * @route DELETE /api/auth/cart/clear
 * @access Private
 */
export const clear_Cart_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;

    await pool.execute("DELETE FROM carts WHERE user_id = ?", [user_id]);

    return res.status(200).json({
      success: true,
      message: "Cart cleared.",
    });
  } catch (error) {
    next(error);
  }
};
