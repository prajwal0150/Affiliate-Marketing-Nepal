import { pool } from "../../database/Database.js";

/**
 * @desc Get chat history between two users
 * @route GET /api/auth/chat/history/:partner_id
 */
export const get_Chat_History_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const { partner_id } = req.params;

    const [messages] = await pool.execute(
      `SELECT * FROM chat_messages 
       WHERE (sender_id = ? AND receiver_id = ?) 
       OR (sender_id = ? AND receiver_id = ?) 
       ORDER BY created_at ASC`,
      [user_id, partner_id, partner_id, user_id]
    );

    // Mark as read if receiving user is the one fetching
    await pool.execute(
      "UPDATE chat_messages SET is_read = 1 WHERE receiver_id = ? AND sender_id = ? AND is_read = 0",
      [user_id, partner_id]
    );

    return res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get list of conversation partners
 * @route GET /api/auth/chat/partners
 */
export const get_Chat_Partners_Controller = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const role = req.user.role;

    let query = "";
    if (role === 'admin') {
      // Admins can see all affiliates
      query = "SELECT user_id, username, email, role FROM users WHERE role = 'affiliate' ORDER BY username ASC";
    } else {
      // Affiliates can see all admins
      query = "SELECT user_id, username, email, role FROM users WHERE role = 'admin' ORDER BY username ASC";
    }

    const [partners] = await pool.execute(query);

    return res.status(200).json({
      success: true,
      data: partners,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Upload chat images
 * @route POST /api/auth/chat/upload
 */
export const upload_Chat_Image_Controller = (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ success: false, error: "No images uploaded." });
  }

  const fileUrls = req.files.map(file => {
    const filePath = file.path.replace(/\\/g, "/");
    return `/${filePath.split("/public/")[1]}`;
  });

  return res.status(200).json({
    success: true,
    file_urls: fileUrls,
  });
};
