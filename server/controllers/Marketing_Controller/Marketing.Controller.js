import { pool } from "../../database/Database.js";
import { template_mail_Service } from "../../services/Email_Service.js";

/**
 * @desc Get all active subscribers
 * @route GET /api/marketing/subscribers
 * @access Admin only
 */
export const get_all_subscribers_Controller = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT email, subscribed_at FROM newsletter_subscribers WHERE status = 'subscribed'"
    );

    res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Send bulk emails to selected subscribers
 * @route POST /api/marketing/send_bulk
 * @access Admin only
 */
export const send_bulk_marketing_email_Controller = async (req, res, next) => {
  try {
    const { subscriber_emails, subject, body } = req.body;

    if (!subscriber_emails || !Array.isArray(subscriber_emails) || subscriber_emails.length === 0) {
      return res.status(400).json({ success: false, message: "No subscribers selected." });
    }

    if (!subject || !body) {
      return res.status(400).json({ success: false, message: "Subject and Body are required." });
    }

    // Convert newlines in body to <br> for HTML email
    const htmlBody = body.replace(/\n/g, '<br>');

    // Send emails
    const sendPromises = subscriber_emails.map(email => 
      template_mail_Service(email, subject, htmlBody)
    );

    await Promise.all(sendPromises);

    res.status(200).json({
      success: true,
      message: `Successfully sent bulk emails to ${subscriber_emails.length} subscribers!`,
    });
  } catch (err) {
    next(err);
  }
};
