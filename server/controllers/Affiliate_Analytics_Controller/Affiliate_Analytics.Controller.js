import { pool } from "../../database/Database.js";

/**
 * @desc Get comprehensive analytics for the current affiliate
 * @route GET /api/auth/affiliate/analytics
 * @access Private (Affiliates)
 */
export const get_Affiliate_Analytics_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;

    // 1. Total Orders as Vendor (Internal Products)
    const [orderStats] = await pool.execute(
      `SELECT 
        COUNT(DISTINCT o.order_id) as total_orders,
        COALESCE(SUM(oi.subtotal), 0) + (COUNT(DISTINCT o.order_id) * 100) as total_revenue
       FROM orders o 
       JOIN order_items oi ON o.order_id = oi.order_id 
       JOIN products p ON oi.product_id = p.product_id 
       WHERE p.user_id = ? AND o.status != 'cancelled'`,
      [user_id]
    );

    // 2. Total External Clicks (Products + Shortened Links)
    const [productClickStats] = await pool.execute(
      `SELECT COALESCE(SUM(clicks), 0) as total_clicks 
       FROM affiliate_external_products 
       WHERE user_id = ?`,
      [user_id]
    );

    const [shortLinkClickStats] = await pool.execute(
      `SELECT COALESCE(SUM(clicks), 0) as total_clicks 
       FROM url_shortener 
       WHERE user_id = ?`,
      [user_id]
    );

    const total_clicks = productClickStats[0].total_clicks + shortLinkClickStats[0].total_clicks;

    // New: Affiliate Links Count
    const [affiliateLinkCountStats] = await pool.execute(
      `SELECT COUNT(*) as total_links FROM affiliate_external_products WHERE user_id = ?`,
      [user_id]
    );

    // 3. Recently Received Orders (First 5)
    const [recentOrders] = await pool.execute(
      `SELECT DISTINCT o.* 
       FROM orders o 
       JOIN order_items oi ON o.order_id = oi.order_id 
       JOIN products p ON oi.product_id = p.product_id 
       WHERE p.user_id = ? 
       ORDER BY o.created_at DESC LIMIT 5`,
      [user_id]
    );

    // 4. Monthly Revenue (Last 6 months) for Internal Products
    const [monthlyRevenue] = await pool.execute(
      `SELECT 
        DATE_FORMAT(o.created_at, '%Y-%m') as month,
        SUM(oi.subtotal) + (COUNT(DISTINCT o.order_id) * 100) as revenue
       FROM orders o
       JOIN order_items oi ON o.order_id = oi.order_id
       JOIN products p ON oi.product_id = p.product_id
       WHERE p.user_id = ? AND o.status != 'cancelled'
       GROUP BY month
       ORDER BY month DESC
       LIMIT 6`,
      [user_id]
    );

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          total_orders: orderStats[0].total_orders,
          total_revenue: orderStats[0].total_revenue,
          total_clicks: total_clicks,
          total_affiliate_links: affiliateLinkCountStats[0].total_links,
        },
        recent_orders: recentOrders,
        revenue_history: monthlyRevenue,
      }
    });
  } catch (error) {
    next(error);
  }
};
