import { pool } from "../../database/Database.js";

/**
 * @desc    Admin dashboard statistics with date filter
 * @route   GET /api/auth/admin/dashboard/stats?filter=week|month|year|all
 * @access  Admin
 */
export const admin_Dashboard_Stats_Controller = async (req, res, next) => {
  const connection = await pool.getConnection();

  try {
    const [
      [[{ total_users }]],
      [[{ total_affiliates }]],
      [[{ total_subscription_revenue }]],
      [subscription_revenue_history]
    ] = await Promise.all([
      connection.query(`SELECT COUNT(*) AS total_users FROM users`),
      connection.query(`SELECT COUNT(*) AS total_affiliates FROM users WHERE role != 'admin'`),
      connection.query(`SELECT IFNULL(SUM(amount_paid), 0) AS total_subscription_revenue FROM subscription_requests WHERE status = 'approved'`),
      connection.query(`
        SELECT 
          DATE_FORMAT(created_at, '%b %y') as month,
          CAST(IFNULL(SUM(amount_paid), 0) AS DOUBLE) as revenue
        FROM subscription_requests
        WHERE status = 'approved'
        GROUP BY DATE_FORMAT(created_at, '%Y-%m')
        ORDER BY DATE_FORMAT(created_at, '%Y-%m') DESC
        LIMIT 6
      `)
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers: total_users,
        totalAffiliates: total_affiliates,
        totalSubscriptionRevenue: total_subscription_revenue,
        revenueHistory: subscription_revenue_history.reverse(),
      },
    });
  } catch (error) {
    next(error);
  } finally {
    connection.release();
  }
};

/**
 * @desc    Admin dashboard revenue history with date filter
 * @route   GET /api/auth/admin/dashboard/revenue-history?filter=week|month|year|all
 * @access  Admin
 */
export const admin_Dashboard_Revenue_History_Controller = async (req, res, next) => {
  const connection = await pool.getConnection();
  const { filter = 'month' } = req.query;

  try {
    let days = 30;
    let intervalValue = '30 DAY';
    let selectClause = '';
    let groupByClause = '';

    switch (filter) {
      case 'week':
        days = 7;
        intervalValue = '7 DAY';
        selectClause = 'DATE(created_at)';
        groupByClause = 'DATE(created_at)';
        break;
      case 'month':
        days = 30;
        intervalValue = '30 DAY';
        selectClause = 'DATE(created_at)';
        groupByClause = 'DATE(created_at)';
        break;
      case 'year':
        days = 365;
        intervalValue = '12 MONTH';
        selectClause = 'DATE_FORMAT(created_at, "%Y-%m")';
        groupByClause = 'DATE_FORMAT(created_at, "%Y-%m")';
        break;
      case 'all':
        const [[{ min_date }]] = await connection.query(
          `SELECT MIN(created_at) as min_date FROM orders WHERE created_at IS NOT NULL`
        );
        if (!min_date) {
          return res.status(200).json({
            success: true,
            data: { labels: [], revenue: [], orders: [], filter: 'all' },
          });
        }
        intervalValue = '3650 DAY';
        selectClause = 'DATE_FORMAT(created_at, "%Y-%m")';
        groupByClause = 'DATE_FORMAT(created_at, "%Y-%m")';
        const earliest = new Date(min_date);
        const today = new Date();
        days = Math.ceil((today - earliest) / (1000 * 60 * 60 * 24));
        break;
    }

    const query = `
      SELECT 
        ${selectClause} as date,
        COUNT(*) as order_count,
        IFNULL(SUM(CASE WHEN status = 'delivered' AND payment_status = 'paid' THEN total_amount ELSE 0 END), 0) as daily_revenue
      FROM orders
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL ${intervalValue})
      GROUP BY ${groupByClause}
      ORDER BY ${groupByClause} ASC
    `;

    const [history] = await connection.query(query);
    const historyMap = new Map();
    history.forEach(h => {
      historyMap.set(h.date, {
        revenue: parseFloat(h.daily_revenue) || 0,
        orders: parseInt(h.order_count) || 0
      });
    });

    const labels = [];
    const revenue = [];
    const orders = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (filter === 'year' || filter === 'all') {
      let monthsToShow = 12;
      if (filter === 'all') {
        const [[{ min_date }]] = await connection.query(`SELECT MIN(created_at) as min_date FROM orders WHERE created_at IS NOT NULL`);
        if (min_date) {
            const earliest = new Date(min_date);
            const yearsDiff = today.getFullYear() - earliest.getFullYear();
            const monthsDiff = today.getMonth() - earliest.getMonth();
            monthsToShow = Math.max(1, yearsDiff * 12 + monthsDiff + 1);
        }
      }
      for (let i = monthsToShow - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setMonth(date.getMonth() - i);
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const dayData = historyMap.get(dateStr) || { revenue: 0, orders: 0 };
        labels.push(date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
        revenue.push(dayData.revenue);
        orders.push(dayData.orders);
      }
    } else {
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        const dayData = historyMap.get(dateStr) || { revenue: 0, orders: 0 };
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        revenue.push(dayData.revenue);
        orders.push(dayData.orders);
      }
    }

    res.status(200).json({
      success: true,
      data: { labels, revenue, orders, filter },
    });
  } catch (error) {
    next(error);
  } finally {
    connection.release();
  }
};

/**
 * @desc    Admin dashboard weekly comparison
 * @route   GET /api/auth/admin/dashboard/weekly-comparison
 * @access  Admin
 */
export const admin_Dashboard_Weekly_Comparison_Controller = async (req, res, next) => {
  const connection = await pool.getConnection();

  try {
    const [[[current_week]], [[last_week]]] = await Promise.all([
      connection.query(`SELECT COUNT(*) as orders, IFNULL(SUM(CASE WHEN status = 'delivered' AND payment_status = 'paid' THEN total_amount ELSE 0 END), 0) as revenue FROM orders WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)`),
      connection.query(`SELECT COUNT(*) as orders, IFNULL(SUM(CASE WHEN status = 'delivered' AND payment_status = 'paid' THEN total_amount ELSE 0 END), 0) as revenue FROM orders WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 14 DAY) AND created_at < DATE_SUB(CURDATE(), INTERVAL 7 DAY)`),
    ]);

    const orderChange = last_week.orders > 0 ? ((current_week.orders - last_week.orders) / last_week.orders * 100).toFixed(1) : 0;
    const revenueChange = last_week.revenue > 0 ? ((current_week.revenue - last_week.revenue) / last_week.revenue * 100).toFixed(1) : 0;

    res.status(200).json({
      success: true,
      data: {
        current_week: { orders: current_week.orders, revenue: parseFloat(current_week.revenue) },
        last_week: { orders: last_week.orders, revenue: parseFloat(last_week.revenue) },
        changes: { orders: parseFloat(orderChange), revenue: parseFloat(revenueChange) }
      },
    });
  } catch (error) {
    next(error);
  } finally {
    connection.release();
  }
};