import { pool } from "../database/Database.js";

/**
 * @desc Checks if the user has reached their plan's resource limits
 * @param {string} resourceType - 'product' or 'link'
 */
export const check_Subscription_Limit = (resourceType) => {
  return async (req, res, next) => {
    try {
      const user_id = req.user.user_id;
      const isAdmin = req.user.role === 'admin';

      // Admins are exempt from limits
      if (isAdmin) return next();

      // 1. Get user's active subscription and its limits
      const [subs] = await pool.execute(
        `SELECT us.plan_id, sp.plan_limits 
         FROM user_subscriptions us 
         JOIN subscription_plans sp ON us.plan_id = sp.plan_id 
         WHERE us.user_id = ? AND us.status = 'active' AND us.expiry_date >= CURDATE()`,
        [user_id]
      );

      // default limits for 'No Active Plan' or 'Free' if not in user_subscriptions
      let limits = {
        max_shortness_links: 5,
        max_products: 2,
        max_affiliate_links: 5,
        profile_ads_space: false
      };

      if (subs.length > 0) {
        const planLimits = typeof subs[0].plan_limits === 'string' 
          ? JSON.parse(subs[0].plan_limits) 
          : subs[0].plan_limits;
        
        if (planLimits) limits = { ...limits, ...planLimits };
      }

      // 2. Perform usage check based on resource type
      if (resourceType === 'product') {
        const [counts] = await pool.execute("SELECT COUNT(*) as count FROM products WHERE user_id = ?", [user_id]);
        if (counts[0].count >= limits.max_products) {
          return res.status(403).json({
            success: false,
            message: `Limit Reached: Direct products (${counts[0].count}) reached threshold of ${limits.max_products}. Upgrade for higher inventory capacity.`,
            limit_reached: true
          });
        }
      } 
      
      else if (resourceType === 'affiliate') {
        const [counts] = await pool.execute("SELECT COUNT(*) as count FROM affiliate_external_products WHERE user_id = ?", [user_id]);
        if (counts[0].count >= limits.max_affiliate_links) {
          return res.status(403).json({
            success: false,
            message: `Limit Reached: Affiliate products (${counts[0].count}) reached threshold of ${limits.max_affiliate_links}. Upgrade for more links.`,
            limit_reached: true
          });
        }
      }

      else if (resourceType === 'shortlink') {
        const [counts] = await pool.execute("SELECT COUNT(*) as count FROM url_shortener WHERE user_id = ?", [user_id]);
        if (counts[0].count >= limits.max_shortness_links) {
          return res.status(403).json({
            success: false,
            message: `Limit Reached: You have reached the limit of ${limits.max_shortness_links} optimized links. Upgrade your plan.`,
            limit_reached: true
          });
        }
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
