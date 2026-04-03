import "../config/env.js"; // Load ENV

import nodemailer from "nodemailer";

const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const WEBSITE = process.env.WEBSITE;

// Define environment variables as strings

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
});

// Verify connection configuration

export const test_Mail_Connection = () => {
  transporter.verify((error) => {
    if (error) {
      console.error("--->> Mail server connection error:", error);
    } else {
      console.log("--->> Mail server is ready to send messages");
    }
  });
};

// Send Mail Config
export const sendMail = async (to, subject, html, attachments = []) => {
  try {
    const info = await transporter.sendMail({
      from: `"${WEBSITE}" <${EMAIL_USER}>`,
      to,
      subject,
      html,
      attachments,
    });

    // console.log("Email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};

// Email verification service
export const email_Verification_Service = async (to, code) => {
  const verifyHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; background: #fff; padding: 20px; border-radius: 6px; border: 1px solid #ddd; text-align: center;">
        <h2 style="color: #333;">Email Verification</h2>
        <p style="color: #555;">Use the code below to verify your email. This code will expire in 2 minutes.</p>
        <div style="display: inline-block; background: #e7edf4; color: #0d141c; font-size: 24px; letter-spacing: 6px; padding: 10px 20px; border-radius: 4px; font-weight: bold;">
            ${code}
        </div>
        <p style="color: #888; font-size: 12px; margin-top: 20px;">If you didn’t request this code, please ignore this email.</p>
    </div>
    `;
  await sendMail(to, "Email Verification", verifyHtml);
};

// Password Change Request
export const password_Change_Req_Service = async (to, code) => {
  const verifyHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; background: #fff; padding: 20px; border-radius: 6px; border: 1px solid #ddd; text-align: center;">
        <h2 style="color: #333;">Password Change Request</h2>
        <p style="color: #555;">Use the code below to verify your email. This code will expire in 2 minutes.</p>
        <div style="display: inline-block; background: #e7edf4; color: #0d141c; font-size: 24px; letter-spacing: 6px; padding: 10px 20px; border-radius: 4px; font-weight: bold;">
            ${code}
        </div>
        <p style="color: #888; font-size: 12px; margin-top: 20px;">If you didn’t request this code, please ignore this email.</p>
    </div>
    `;
  await sendMail(to, "Password Change Request", verifyHtml);
};

// Email 2FA service
export const email_2FA_Service = async (to, code) => {
  const verifyHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; background: #fff; padding: 20px; border-radius: 6px; border: 1px solid #ddd; text-align: center;">
        <h2 style="color: #333;">2FA Setup</h2>
        <p style="color: #555;">Use the code below to verify your 2FA. This code will expire in 2 minutes.</p>
        <div style="display: inline-block; background: #e7edf4; color: #0d141c; font-size: 24px; letter-spacing: 6px; padding: 10px 20px; border-radius: 4px; font-weight: bold;">
            ${code}
        </div>
        <p style="color: #888; font-size: 12px; margin-top: 20px;">If you didn’t request this code, please ignore this email.</p>
    </div>
    `;
  await sendMail(to, "2FA Setup", verifyHtml);
};

// Email 2FA Disable service
export const email_2FA_Disable_Service = async (to, code) => {
  const verifyHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; background: #fff; padding: 20px; border-radius: 6px; border: 1px solid #ddd; text-align: center;">
        <h2 style="color: #333;">2FA Disable</h2>
        <p style="color: #555;">Use the code below to verify your 2FA. This code will expire in 2 minutes.</p>
        <div style="display: inline-block; background: #e7edf4; color: #0d141c; font-size: 24px; letter-spacing: 6px; padding: 10px 20px; border-radius: 4px; font-weight: bold;">
            ${code}
        </div>
        <p style="color: #888; font-size: 12px; margin-top: 20px;">If you didn’t request this code, please ignore this email.</p>
    </div>
    `;
  await sendMail(to, "2FA Disable", verifyHtml);
};

//  Login 2FA service
export const Login_2FA_Service = async (to, code) => {
  const verifyHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; background: #fff; padding: 20px; border-radius: 6px; border: 1px solid #ddd; text-align: center;">
        <h2 style="color: #333;">2FA Login Verification</h2>
        <p style="color: #555;">Use the code below to complete your login. This code will expire in 2 minutes.</p>
        <div style="display: inline-block; background: #e7edf4; color: #0d141c; font-size: 24px; letter-spacing: 6px; padding: 10px 20px; border-radius: 4px; font-weight: bold;">
            ${code}
        </div>
        <p style="color: #888; font-size: 12px; margin-top: 20px;">If you didn’t request this code, please ignore this email.</p>
    </div>
    `;
  await sendMail(to, "2FA Login", verifyHtml);
};

// Password Changed Notification Service
export const Password_Changed_Notification_Service = async (to) => {
  const alertHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; background: #ffffff; padding: 20px; border-radius: 6px; border: 1px solid #ddd; text-align: center;">
        <h2 style="color: #333;">Password Changed Successfully</h2>

        <p style="color: #555;">
            This is a security notification to inform you that your account password
            was changed successfully.
        </p>

        <div style="margin: 20px 0; padding: 12px; background: #e8f5e9; color: #1b5e20; border-radius: 4px; font-weight: 600;">
            ✔ Your password has been updated
        </div>

        <p style="color: #555;">
            <strong>If this wasn’t you</strong>, please contact our support team immediately
            and reset your password to secure your account.
        </p>

        <p style="color: #888; font-size: 12px; margin-top: 20px;">
            This email was sent for security purposes. No further action is required
            if you recognize this activity.
        </p>
    </div>
    `;

  await sendMail(to, "Your Password Was Changed", alertHtml);
};

export const order_Delivered_Notification_Service = async (to, orderNumber) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; background: #ffffff; padding: 20px; border-radius: 6px; border: 1px solid #ddd; text-align: center;">
        <h2 style="color: #333;">Order Delivered!</h2>
        <p style="color: #555;">
            Your order <strong>${orderNumber}</strong> has been successfully delivered.
        </p>
        <p style="color: #888; font-size: 12px; margin-top: 20px;">
            Thank you for shopping with us! If you have any feedback, feel free to reply to this email.
        </p>
    </div>
    `;

  await sendMail(to, "Your Order Has Been Delivered ✔", html);
};

export const order_Confirmed_Notification_Service = async (to, orderNumber, fullName) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; background: #ffffff; padding: 20px; border-radius: 6px; border: 1px solid #ddd; text-align: center;">
        <h2 style="color: #333;">Order Confirmed!</h2>
        <p style="color: #555;">
            Hello ${fullName}, your order <strong>${orderNumber}</strong> has been confirmed and is now being processed.
        </p>
        <p style="color: #888; font-size: 12px; margin-top: 20px;">
            We will notify you once your order has been shipped.
        </p>
    </div>
    `;

  await sendMail(to, "Your Order Has Been Confirmed ✔", html);
};

export const order_Cancelled_Notification_Service = async (to, orderNumber, reason) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; background: #ffffff; padding: 20px; border-radius: 6px; border: 1px solid #ddd; text-align: center;">
        <h2 style="color: #d32f2f;">Order Cancelled</h2>
        <p style="color: #555;">
            Your order <strong>${orderNumber}</strong> has been cancelled.
        </p>
        <p style="color: #555;">
            <strong>Reason:</strong> ${reason || 'Not specified'}
        </p>
        <p style="color: #888; font-size: 12px; margin-top: 20px;">
            If you have any questions, please contact our support team.
        </p>
    </div>
    `;

  await sendMail(to, "Update on your Order: Cancelled", html);
};

export const order_Shipped_Notification_Service = async (
  to,
  orderNumber,
  trackingNumber,
  courierName,
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; background: #ffffff; padding: 20px; border-radius: 6px; border: 1px solid #ddd; text-align: center;">
        <h2 style="color: #333;">Order Shipped!</h2>

        <p style="color: #555;">
            Good news! Your order <strong>${orderNumber}</strong> has been shipped.
        </p>

        <div style="margin: 15px 0; padding: 12px; background: #e3f2fd; border-radius: 4px;">
            <p style="margin: 0; color: #0d47a1; font-weight: 600;">Courier: ${courierName || "N/A"}</p>
            <p style="margin: 0; color: #0d47a1; font-weight: 600;">Tracking No: ${trackingNumber || "N/A"}</p>
        </div>

        <p style="color: #555;">
            You can track your shipment using the above tracking details.
        </p>

        <p style="color: #888; font-size: 12px; margin-top: 20px;">
            We will notify you once your order has been delivered ✔
        </p>
    </div>
    `;

  await sendMail(to, "Your Order Has Shipped ✔ ", html);
};

export const template_mail_Service = async (
  to,
  subject,
  message,
  attachments = [],
) => {
  const final_html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; background: #ffffff; padding: 20px; border-radius: 6px; border: 1px solid #ddd; text-align: center;">
        <h2 style="color: #333;">${subject}</h2>

        <div style="color: #555; text-align: left; margin-top: 15px;">
            ${message} 
        </div>

        <p style="color: #888; font-size: 12px; margin-top: 20px;">
            You are receiving this email because you subscribed to our service. 
        </p>
    </div>
  `;

  await sendMail(to, subject, final_html, attachments);
};
