import { pool } from "../../database/Database.js";

/**
 * @desc    Client dashboard statistics with affiliate-focused data
 * @route   GET /api/auth/client/dashboard/stats
 * @access  Client (Affiliate)
 */
export const user_Dashboard_Stats_Controller = async (req, res, next) => {
  const connection = await pool.getConnection();
  const user_id = req.user.user_id;

  try {
    const [
      [[{ total_orders }]],
      [[{ total_products }]],
      [[{ total_clicks }]],
      [[{ total_short_clicks }]],
      [subscription],
      [[{ active_normal }]],
      [[{ active_affiliate }]]
    ] = await Promise.all([
      // 1. Total Orders placed by user
      connection.query(
        `SELECT COUNT(*) AS total_orders FROM orders WHERE user_id = ?`,
        [user_id]
      ),

      // 2. Affiliate Products listed by user
      connection.query(
        `SELECT COUNT(*) AS total_products FROM affiliate_external_products WHERE user_id = ?`,
        [user_id]
      ),

      // 3. Total Clicks on Affiliate Products
      connection.query(
        `SELECT IFNULL(SUM(clicks), 0) AS total_clicks FROM affiliate_external_products WHERE user_id = ?`,
        [user_id]
      ),

      // 4. URL Shortener Clicks
      connection.query(
        `SELECT IFNULL(SUM(clicks), 0) AS total_short_clicks FROM url_shortener WHERE user_id = ?`,
        [user_id]
      ),

      // 5. Active Subscription
      connection.query(
        `SELECT p.name as plan_name, s.expiry_date, s.status 
         FROM user_subscriptions s 
         JOIN subscription_plans p ON s.plan_id = p.plan_id 
         WHERE s.user_id = ? AND s.status = 'active' LIMIT 1`,
        [user_id]
      ),

      // 6. Active Normal Products
      connection.query(
        `SELECT COUNT(*) AS active_normal FROM products WHERE user_id = ? AND status = 'active'`,
        [user_id]
      ),

      // 7. Active Affiliate Products
      connection.query(
        `SELECT COUNT(*) AS active_affiliate FROM affiliate_external_products WHERE user_id = ? AND status = 'active'`,
        [user_id]
      ),
    ]);

    // Top 4 Products by clicks
    const [topProducts] = await connection.query(
      `SELECT name, clicks, image_url as image 
       FROM affiliate_external_products 
       WHERE user_id = ? 
       ORDER BY clicks DESC LIMIT 4`,
      [user_id]
    );

    // Traffic Data (Last 7 Days)
    const [trafficHistory] = await connection.query(
      `SELECT 
         DATE(c.clicked_at) as click_date,
         COUNT(*) as count
       FROM affiliate_product_clicks c
       JOIN affiliate_external_products p ON c.product_id = p.id
       WHERE p.user_id = ? AND c.clicked_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY DATE(c.clicked_at)
       ORDER BY DATE(c.clicked_at) ASC`,
      [user_id]
    );

    // Map trafficHistory to a full 7-day array
    const trafficMap = new Map();
    trafficHistory.forEach(h => {
      const d = new Date(h.click_date);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      trafficMap.set(dateStr, h.count);
    });

    const trafficDataRaw = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      trafficDataRaw.push(trafficMap.get(dateStr) || 0);
    }

    // Normalize to 0-100 for percentage height in frontend
    const maxClicks = Math.max(...trafficDataRaw, 0);
    const trafficData = maxClicks > 0 
      ? trafficDataRaw.map(count => Math.round((count / maxClicks) * 100))
      : [];

    res.status(200).json({
      success: true,
      data: {
        totalClicks: Number(total_clicks) + Number(total_short_clicks),
        activeNormalProducts: active_normal,
        activeAffiliateProducts: active_affiliate,
        subscription: subscription[0] || null,
        topProducts: topProducts.map(p => ({
          ...p,
          image: p.image?.startsWith('http') ? p.image : (p.image ? `${p.image}` : null)
        })),
        isPro: (subscription[0]?.plan_name || "").toLowerCase().includes("pro"),
        trafficData: trafficData // Added for chart
      },
    });
  } catch (error) {
    next(error);
  } finally {
    connection.release();
  }
};
