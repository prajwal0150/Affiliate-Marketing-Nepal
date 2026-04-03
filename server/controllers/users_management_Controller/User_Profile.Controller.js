import { pool } from "../../database/Database.js";
import fs from "fs";
import path from "path";
import { createNotification } from "../../services/Notification_Service.js";
import { UAParser } from "ua-parser-js";


/**
 * @desc Update user profile (username, email, or profile picture)
 * @route PUT /api/users/update_profile
 * @access Private (user must be logged in)
 */
export const update_Profile_Controller = async (req, res, next) => {
  try {
    const user_id = req.user?.user_id;
    if (!user_id) {
      return res.status(401).json({ success: false, message: "Unauthorized user." });
    }

    const { username, email, gender } = req.body;
    let updateFields = [];
    let values = [];

    // Handle text updates
    if (username) {
      updateFields.push("username = ?");
      values.push(username);
    }
    if (email) {
      updateFields.push("email = ?");
      values.push(email);
    }

    if (gender) {
      updateFields.push("gender = ?");
      values.push(gender);
    }
    let profilePicUpdated = false;
    let newProfilePicUrl = null;

    // Handle uploaded file
    if (req.file) {
      const profilePicPath = req.file.path.replace(/\\/g, "/"); // fix Windows path slashes
      newProfilePicUrl = profilePicPath ? profilePicPath.split("public")[1] : null;

      // Optionally delete old image (if you store file path in DB)
      const [oldUser] = await pool.query(
        "SELECT profile_pic FROM user_profile_page WHERE user_id = ?",
        [user_id]
      );

      if (oldUser?.[0]?.profile_pic && oldUser[0].profile_pic !== "/public/default.png") {
        const relativePath = oldUser[0].profile_pic.replace(/^\/+/, "");

        const filePath = path.join(
          process.cwd(),
          "server",
          "uploads",
          "public",
          relativePath
        );

        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }

      profilePicUpdated = true;
    }

    // If nothing to update
    if (updateFields.length === 0 && !profilePicUpdated) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    // Run update query for user table fields
    if (updateFields.length > 0) {
      values.push(user_id); // for WHERE clause
      const query = `UPDATE users SET ${updateFields.join(", ")} WHERE user_id = ?`;

      const [result] = await pool.query(query, values);

      if (result.affectedRows === 0 && !profilePicUpdated) {
        return res.status(404).json({ success: false, message: "User not found." });
      }
    }

    // Run update query for profile picture
    if (profilePicUpdated) {
        const [existing] = await pool.query("SELECT user_profile_page_id FROM user_profile_page WHERE user_id = ?", [user_id]);
        if (existing.length > 0) {
            await pool.query("UPDATE user_profile_page SET profile_pic = ? WHERE user_id = ?", [newProfilePicUrl, user_id]);
        } else {
            await pool.query("INSERT INTO user_profile_page (user_id, profile_pic) VALUES (?, ?)", [user_id, newProfilePicUrl]);
        }
    }


    const parser = new UAParser(req.headers["user-agent"]);
    const ua = parser.getResult();
    const deviceName = ua.device.model ? `${ua.device.vendor || ""} ${ua.device.model}`.trim() : "Desktop";
    const browser = ua.browser.name || "Unknown Browser";
    const os = ua.os.name || "Unknown OS";
    const deviceInfo = `${deviceName} • ${browser} on ${os}`;

    // Profile update notification
    await createNotification({
      user_id: user_id,
      title: "Profile Updated",
      link: "/dashboard/settings",
      description: `Your profile was updated successfully from ${deviceInfo}.`,
      icon: "fa-solid fa-user-pen",
      type: "profile"
    });

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Update user profile page (bio, social links, cover image, ad banner)
 * @route PUT /api/auth/users/update_profile_page
 * @access Private
 */
export const update_Profile_Page_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id; 
    const { bio, social_links } = req.body;
    
    // Check if profile page record exists
    const [existing] = await pool.query(
      "SELECT user_profile_page_id, cover_image, ad_banner_image, bio, social_links FROM user_profile_page WHERE user_id = ?",
      [user_id]
    );

    let cover_image = existing[0]?.cover_image || null;
    let ad_banner_image = existing[0]?.ad_banner_image || null;

    // Handle File Uploads
    if (req.files) {
      if (req.files.cover_image) {
        const file = req.files.cover_image[0];
        const filePath = file.path.replace(/\\/g, "/");
        const cover_url = filePath.split("public")[1];
        
        // Delete old cover image if exists
        if (cover_image) {
          const oldPath = path.join(process.cwd(), "server", "uploads", "public", cover_image);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        cover_image = cover_url;
      }

      if (req.files.ad_banner_image) {
        const file = req.files.ad_banner_image[0];
        const filePath = file.path.replace(/\\/g, "/");
        const ad_url = filePath.split("public")[1];

        // Delete old ad banner image if exists
        if (ad_banner_image) {
          const oldPath = path.join(process.cwd(), "server", "uploads", "public", ad_banner_image);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        ad_banner_image = ad_url;
      }
    }

    if (existing.length > 0) {
      // Update existing
      await pool.query(
        `UPDATE user_profile_page 
         SET bio = ?, social_links = ?, cover_image = ?, ad_banner_image = ? 
         WHERE user_id = ?`,
        [
          bio !== undefined ? bio : existing[0].bio, 
          social_links !== undefined ? (typeof social_links === 'string' ? social_links : JSON.stringify(social_links)) : existing[0].social_links, 
          cover_image, 
          ad_banner_image, 
          user_id
        ]
      );
    } else {
      // Create new
      await pool.query(
        `INSERT INTO user_profile_page (user_id, bio, social_links, cover_image, ad_banner_image) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          user_id, 
          bio || "", 
          social_links ? (typeof social_links === 'string' ? social_links : JSON.stringify(social_links)) : "{}", 
          cover_image, 
          ad_banner_image
        ]
      );
    }

    return res.status(200).json({
      success: true,
      message: "Profile page updated successfully.",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get public profile page data by slug
 * @route GET /api/profile/:slug
 * @access Public
 */
export const get_Profile_Page_Controller = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const [rows] = await pool.query(
      `SELECT 
        u.user_id, u.username, p.profile_pic, u.role,
        p.bio, p.social_links, p.cover_image, p.ad_banner_image, p.slug,
        subs.plan_name, subs.plan_limits
       FROM users u
       LEFT JOIN user_profile_page p ON u.user_id = p.user_id
       LEFT JOIN (
         SELECT us.user_id, sp.name as plan_name, sp.plan_limits 
         FROM user_subscriptions us
         JOIN subscription_plans sp ON us.plan_id = sp.plan_id
         WHERE us.status = 'active'
       ) subs ON u.user_id = subs.user_id
       WHERE p.slug = ? LIMIT 1`,
      [slug]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const user = rows[0];
    
    // Parse JSON fields
    if (user.social_links && typeof user.social_links === 'string') {
      try { user.social_links = JSON.parse(user.social_links); } catch(e) { user.social_links = {}; }
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};
