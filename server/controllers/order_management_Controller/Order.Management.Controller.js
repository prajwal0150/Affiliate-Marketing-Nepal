import { pool } from "../../database/Database.js";
import { generateOrderNumber, generateTrackingNumber } from "../../utils/Generator_Utils.js";
import { createNotification } from "../../services/Notification_Service.js";
import { 
  order_Confirmed_Notification_Service, 
  order_Shipped_Notification_Service, 
  order_Delivered_Notification_Service,
  order_Cancelled_Notification_Service
} from "../../services/Email_Service.js";

/**
 * @desc Create a new order (Checkout)
 * @route POST /api/auth/orders/checkout
 * @access Private (Affiliates)
 */
export const checkout_Order_Controller = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const {
      shipping_full_name,
      shipping_phone,
      shipping_secondary_phone,
      shipping_email,
      shipping_address_line1,
      shipping_city,
      shipping_state,
      payment_method,
      items, // Array of { product_id, quantity }
    } = req.body;

    const user_id = req.user ? req.user.user_id : null;
    const order_number = generateOrderNumber();

    let subtotal = 0;
    const orderItemsData = [];

    // 1. Validate items and check stock
    for (const item of items) {
      const [productRows] = await connection.execute(
        "SELECT product_id, name, price, discount, stock, user_id FROM products WHERE product_id = ? FOR UPDATE",
        [item.product_id]
      );

      if (productRows.length === 0) {
        throw new Error(`Product with ID ${item.product_id} not found.`);
      }

      const product = productRows[0];
      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product: ${product.name}`);
      }

      const unitPrice = product.price;
      const discountPercent = product.discount || 0;
      const itemSubtotal = (unitPrice * (1 - discountPercent / 100)) * item.quantity;

      subtotal += itemSubtotal;

      orderItemsData.push({
        product_id: product.product_id,
        product_name: product.name,
        quantity: item.quantity,
        unit_price: unitPrice,
        discount_percent: discountPercent,
        subtotal: itemSubtotal,
        owner_id: product.user_id // The vendor who owns this product
      });

      // Update stock
      await connection.execute(
        "UPDATE products SET stock = stock - ? WHERE product_id = ?",
        [item.quantity, product.product_id]
      );
    }

    const shipping_charge = 100.0;
    const total_amount = subtotal + shipping_charge;

    // 2. Insert Main Order
    const [orderResult] = await connection.execute(
      `INSERT INTO orders (
        user_id, order_number, status, payment_status, payment_method, 
        subtotal, shipping_charge, total_amount, 
        shipping_full_name, shipping_phone, shipping_secondary_phone, 
        shipping_email, shipping_address_line1, shipping_city, shipping_state
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id, order_number, 'pending', 'pending', payment_method,
        subtotal, shipping_charge, total_amount,
        shipping_full_name, shipping_phone, shipping_secondary_phone || "",
        shipping_email || null, shipping_address_line1, shipping_city, shipping_state
      ]
    );

    const order_id = orderResult.insertId;

    // 3. Insert Order Items and Notify Vendors
    for (const item of orderItemsData) {
      await connection.execute(
        `INSERT INTO order_items (
          order_item_id, order_id, product_id, product_name, quantity, unit_price, discount_percent, subtotal
        ) VALUES (NULL, ?, ?, ?, ?, ?, ?, ?)`,
        [
          order_id, item.product_id, item.product_name, item.quantity, 
          item.unit_price, item.discount_percent, item.subtotal
        ]
      );

      // Notify the product owner (Vendor)
      await createNotification({
        user_id: item.owner_id,
        title: "New Sale Received",
        description: `Your product '${item.product_name}' was purchased. Order #${order_number}`,
        icon: "fa-solid fa-money-bill-trend-up",
        type: "order",
        link: `/vendor/orders/${order_id}`
      });
    }


    // 4. Notify Buyer (via system notification if registered)
    if (user_id) {
      await createNotification({
        user_id,
        title: "Order Placed Successfully",
        description: `Your order ${order_number} has been placed. Amount: रू ${total_amount.toFixed(2)}`,
        icon: "fa-solid fa-cart-shopping",
        type: "order",
        link: `/account/orders/${order_id}`
      });

      // 5. Clear cart (only for registered users)
      await connection.execute("DELETE FROM carts WHERE user_id = ?", [user_id]);
    }

    await connection.commit();

    // 6. Send Order Confirmation Email to Buyer
    try {
      if (shipping_email) {
        await order_Confirmed_Notification_Service(shipping_email, order_number, shipping_full_name);
      }
    } catch (emailError) {
      console.error("Failed to send order confirmation email:", emailError);
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order_id,
      order_number,
    });

  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

/**
 * @desc Get orders placed BY the current affiliate
 * @route GET /api/auth/orders/my-orders
 * @access Private (Affiliates)
 */
export const get_My_Orders_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const { page = 1, limit = 10, status = "all", search = "" } = req.query;
    const offset = (page - 1) * limit;

    let query = "SELECT * FROM orders WHERE user_id = ?";
    const params = [user_id];

    if (status !== "all") {
      query += " AND status = ?";
      params.push(status);
    }
    if (search) {
      query += " AND (order_number LIKE ? OR shipping_full_name LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit), parseInt(offset));

    const [orders] = await pool.execute(query, params);

    let countQuery = "SELECT COUNT(*) as total FROM orders WHERE user_id = ?";
    const countParams = [user_id];
    if (status !== "all") {
      countQuery += " AND status = ?";
      countParams.push(status);
    }
    if (search) {
      countQuery += " AND (order_number LIKE ? OR shipping_full_name LIKE ?)";
      countParams.push(`%${search}%`, `%${search}%`);
    }
    const [countResult] = await pool.execute(countQuery, countParams);

    return res.status(200).json({
      success: true,
      data: orders,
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
 * @desc Get detailed order info (for buyer or seller)
 * @route GET /api/auth/orders/:id
 * @access Private (Affiliates)
 */
export const get_Order_Info_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;

    // Check if user is either the buyer OR the owner of a product in this order
    const [checkRows] = await pool.execute(
      `SELECT DISTINCT o.order_id 
       FROM orders o 
       LEFT JOIN order_items oi ON o.order_id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.product_id
       WHERE o.order_id = ? AND (o.user_id = ? OR p.user_id = ?)`,
      [id, user_id, user_id]
    );

    if (checkRows.length === 0) {
      return res.status(404).json({ success: false, error: "Order not found or access denied." });
    }

    const [orderRows] = await pool.execute("SELECT * FROM orders WHERE order_id = ?", [id]);
    const order = orderRows[0];

    const [items] = await pool.execute(
      `SELECT oi.*, p.name as product_name, p.user_id as owner_id 
       FROM order_items oi 
       JOIN products p ON oi.product_id = p.product_id 
       WHERE oi.order_id = ?`,
      [id]
    );

    return res.status(200).json({
      success: true,
      data: { order, items },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get orders RECEIVED by the current affiliate (Vendor view)
 * @route GET /api/auth/vendor/orders
 * @access Private (Affiliates)
 */
export const get_Received_Orders_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const { page = 1, limit = 10, status = "all", search = "" } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT DISTINCT o.* 
      FROM orders o 
      JOIN order_items oi ON o.order_id = oi.order_id 
      JOIN products p ON oi.product_id = p.product_id 
      WHERE p.user_id = ?`;
    const params = [user_id];

    if (status !== "all") {
      query += " AND o.status = ?";
      params.push(status);
    }
    if (search) {
      query += " AND (o.order_number LIKE ? OR o.shipping_full_name LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    query += " ORDER BY o.created_at DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit), parseInt(offset));

    const [orders] = await pool.execute(query, params);

    let countQuery = `
      SELECT COUNT(DISTINCT o.order_id) as total 
      FROM orders o 
      JOIN order_items oi ON o.order_id = oi.order_id 
      JOIN products p ON oi.product_id = p.product_id 
      WHERE p.user_id = ?`;
    const countParams = [user_id];
    if (status !== "all") {
      countQuery += " AND o.status = ?";
      countParams.push(status);
    }
    if (search) {
      countQuery += " AND (o.order_number LIKE ? OR o.shipping_full_name LIKE ?)";
      countParams.push(`%${search}%`, `%${search}%`);
    }
    const [countResult] = await pool.execute(countQuery, countParams);

    return res.status(200).json({
      success: true,
      data: orders,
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
 * @desc Update order status (as a Vendor)
 * @route PATCH /api/auth/vendor/orders/:id
 * @access Private (Affiliates)
 */
export const update_Order_Status_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, payment_status, tracking_number, courier_name, estimated_delivery_date } = req.body;
    const user_id = req.user.user_id;

    // Verify vendor owns at least one product in this order
    const [checkRows] = await pool.execute(
      `SELECT DISTINCT o.order_id 
       FROM orders o 
       JOIN order_items oi ON o.order_id = oi.order_id 
       JOIN products p ON oi.product_id = p.product_id 
       WHERE o.order_id = ? AND p.user_id = ?`,
      [id, user_id]
    );

    if (checkRows.length === 0) {
      return res.status(403).json({ success: false, error: "Access denied or order not found." });
    }

    const updates = [];
    const params = [];
    let effectiveTrackingNumber = tracking_number;
    let effectiveCourierName = courier_name;

    // If status is being set to 'shipped' and no tracking number provided, generate one
    if (status === 'shipped' && !tracking_number) {
        effectiveTrackingNumber = generateTrackingNumber();
        if (!courier_name) effectiveCourierName = "Local Logistics";
    }

    if (status) { updates.push("status = ?"); params.push(status); }
    if (payment_status) { updates.push("payment_status = ?"); params.push(payment_status); }
    if (effectiveTrackingNumber !== undefined) { updates.push("tracking_number = ?"); params.push(effectiveTrackingNumber); }
    if (effectiveCourierName !== undefined) { updates.push("courier_name = ?"); params.push(effectiveCourierName); }
    if (estimated_delivery_date !== undefined) { updates.push("estimated_delivery_date = ?"); params.push(estimated_delivery_date); }

    if (updates.length > 0) {
      params.push(id);
      await pool.execute(`UPDATE orders SET ${updates.join(", ")} WHERE order_id = ?`, params);

      // Notify buyer
      const [orderRows] = await pool.execute("SELECT user_id, order_number, shipping_email, shipping_full_name FROM orders WHERE order_id = ?", [id]);
      const orderData = orderRows[0];

      if (orderData.user_id) {
        await createNotification({
          user_id: orderData.user_id,
          title: "Order Status Updated",
          description: `Your order ${orderData.order_number} status updated to: ${status || 'Updated'}.`,
          icon: "fa-solid fa-truck-fast",
          type: "order",
          link: `/account/orders/${id}`
        });
      }

      // Send Email Notification if status is 'processing', 'shipped', or 'delivered'
      // Send Email Notification
      try {
        const [orderRows] = await pool.execute(
          "SELECT shipping_email, order_number, shipping_full_name FROM orders WHERE order_id = ?",
          [id]
        );
        if (orderRows.length > 0) {
          const { shipping_email, order_number, shipping_full_name } = orderRows[0];
          if (status === "shipped") await order_Shipped_Notification_Service(shipping_email, order_number, effectiveTrackingNumber, effectiveCourierName);
          else if (status === "delivered") await order_Delivered_Notification_Service(shipping_email, order_number);
          else if (status === "cancelled") await order_Cancelled_Notification_Service(shipping_email, order_number);
          else if (status === "processing") await order_Confirmed_Notification_Service(shipping_email, order_number, shipping_full_name);
        }
      } catch (emailError) {
        console.error("Failed to send status update email:", emailError);
      }
    }

    return res.status(200).json({ success: true, message: "Order updated successfully." });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Cancel order (by the buyer)
 * @route PATCH /api/auth/orders/:id/cancel
 * @access Private (Affiliates)
 */
export const cancel_Order_Controller = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const { reason } = req.body;
    const user_id = req.user.user_id;

    const [orderRows] = await connection.execute(
      "SELECT * FROM orders WHERE order_id = ? AND user_id = ? FOR UPDATE",
      [id, user_id]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({ success: false, error: "Order not found or access denied." });
    }

    const order = orderRows[0];
    if (order.status !== "pending" && order.status !== "processing") {
      return res.status(400).json({ success: false, error: "Order cannot be cancelled in its current state." });
    }

    await connection.execute(
      "UPDATE orders SET status = ?, cancelled_at = CURRENT_TIMESTAMP, cancellation_reason = ? WHERE order_id = ?",
      ["cancelled", reason || "Cancelled by user", id]
    );

    // Restore stock
    const [items] = await connection.execute(
      "SELECT product_id, quantity FROM order_items WHERE order_id = ?", [id]
    );
    for (const item of items) {
      await connection.execute("UPDATE products SET stock = stock + ? WHERE product_id = ?", [item.quantity, item.product_id]);
    }

    await connection.commit();
    return res.status(200).json({ success: true, message: "Order cancelled successfully." });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

/**
 * @desc Delete order from history (buyer only)
 * @route DELETE /api/auth/orders/:id
 * @access Private (Affiliates)
 */
export const delete_Order_Controller = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user_id = req.user.user_id;

    const [orderRows] = await pool.execute(
      "SELECT status FROM orders WHERE order_id = ? AND user_id = ?",
      [id, user_id]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({ success: false, error: "Order not found." });
    }

    if (!['cancelled', 'delivered', 'refunded'].includes(orderRows[0].status)) {
      return res.status(400).json({ success: false, error: "Only finalized orders can be deleted from history." });
    }

    await pool.execute("DELETE FROM orders WHERE order_id = ?", [id]);
    return res.status(200).json({ success: true, message: "Order removed from history." });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Track order publically
 * @route GET /api/public/orders/track/:order_number
 * @access Public
 */
export const track_Order_Controller = async (req, res, next) => {
  try {
    const { order_number } = req.params;
    const cleanNum = order_number.trim();
    console.log("[TRACK_DEBUG] Received Param:", order_number, "| Cleaned:", cleanNum);

    const [orderRows] = await pool.execute(
      "SELECT order_id, order_number, status, shipping_full_name, shipping_city, shipping_state, total_amount, tracking_number, courier_name, estimated_delivery_date, created_at FROM orders WHERE TRIM(order_number) = ?",
      [cleanNum]
    );

    console.log("[TRACK_DEBUG] DB Result Count:", orderRows.length);
    if (orderRows.length > 0) {
      console.log("[TRACK_DEBUG] DB Order Found ID:", orderRows[0].order_id);
    }

    if (orderRows.length === 0) {
      return res.status(404).json({ success: false, error: "Order not found." });
    }

    const [items] = await pool.execute(
      `SELECT oi.*, p.name as product_name 
       FROM order_items oi 
       JOIN products p ON oi.product_id = p.product_id 
       WHERE oi.order_id = ?`,
      [orderRows[0].order_id]
    );

    return res.status(200).json({
      success: true,
      data: { ...orderRows[0], items },
    });
  } catch (error) {
    next(error);
  }
};
