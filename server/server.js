import "./config/env.js"; // Load ENV

// ========================== IMPORT REQUIRED PACKAGES ==========================

// Import Express framework for building REST APIs and web applications
import express from "express";

// Helmet helps secure Express apps by setting various HTTP headers
import helmet from "helmet";

// Database conenction query
import { pool } from "./database/Database.js";

import { check_Auth } from "./middleware/Authentication_Middleware.js";

import fs from "fs";

// Parses cookies sent by the client (used for sessions, authentication, etc.)
import cookieParser from "cookie-parser";

// Enables Cross-Origin Resource Sharing (CORS) so frontend apps on other domains can access the API
import cors from "cors";

// Celebrate is a validation library built on Joi for validating request data
import { errors, isCelebrateError } from "celebrate";

// Provides an HTTP server instance to work with low-level HTTP functionalities
import http from "http";

// Passport is an authentication middleware for Node.js (used here for Google OAuth)
import passport from "passport";

// Import the Google OAuth 2.0 strategy for Passport
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

import bcrypt from "bcrypt";
import { generate_Secure_Token_utils } from "./utils/Generator_Utils.js";

// =============================================================================

import { createRequire } from "module"; //custom createRequire
const require = createRequire(import.meta.url); //custom createRequire

const session = require("express-session"); // To make session based authentication
const MySQLStore = require("express-mysql-session")(require("express-session")); // To store session in database

import { fileURLToPath } from "url";
import { dirname, join } from "path";

// Get __dirname equivalent in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

//Other Imports

import { testConnection } from "./database/Database.js"; // testconenction to verify database conenction
import { test_Mail_Connection } from "./services/Email_Service.js"; // testconenction to verify database conenction

// Initialize Express app
const app = express();

// ------------------- MIDDLEWARE ------------------- //

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],

        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://cdn.tailwindcss.com",
          "https://cdn.jsdelivr.net",
          "https://cdnjs.cloudflare.com",
        ],

        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://fonts.googleapis.com",
          "https://cdnjs.cloudflare.com",
          "https://cdn.tailwindcss.com",
        ],

        imgSrc: [
          "'self'",
          "data:",
          "blob:",
          "https://cdn-icons-png.flaticon.com",
          "https://lh3.googleusercontent.com",
          "https://cdn.jsdelivr.net",
        ],

        fontSrc: [
          "'self'",
          "data:",
          "https://fonts.gstatic.com",
          "https://cdnjs.cloudflare.com",
        ],

        frameSrc: ["'self'"],

        connectSrc: [
          "'self'",
          "https://cdn.jsdelivr.net",
          "https://cdnjs.cloudflare.com",
          "http://localhost:5173",
        ],

        mediaSrc: ["'self'", "blob:", "data:"],
      },
    },
  }),
);

// Enable CORS (Cross-Origin Resource Sharing) for all routes
const allowedOrigins = ["http://localhost:5173"];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

// Parse incoming JSON requests
app.use(express.json());

// Trust the first proxy
app.set("trust proxy", 1);

// Parse incoming FORM Data
app.use(express.urlencoded({ extended: true }));

// Parse cookies from incoming requests
app.use(cookieParser());

const server = http.createServer(app);

// Initialize Socket.io
import { initSocket } from "./services/Socket_Service.js";
initSocket(server);

// Set EJS as the view engine
app.set("view engine", "ejs");
app.set("views", join(__dirname, "..", "Client", "Html", "views"));

// Express-Mysql-Session-Store Configuration
const options = {
  host: process.env.SQL_HOST || "localhost",
  port: process.env.SQL_PORT || 3306,
  user: process.env.SQL_USER || "root",
  password: process.env.SQL_PASSWORD || "",
  database: process.env.SQL_DATABASE || "affiliate_nepal",

  schema: {
    tableName: "sessions",
    columnNames: { session_id: "id", expires: "expires", data: "data" },
  },
};

// Create store
let sessionStore;

if (!global.sessionStore) {
  sessionStore = new MySQLStore(options);
  global.sessionStore = sessionStore;
} else {
  sessionStore = global.sessionStore;
}
export { sessionStore }; //Export store

app.use(
  session({
    key: "U_A_T",
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 1000 * 60 * 60,
    }, // 1 hour
  }),
);

// Google OAUTH Login

app.use(passport.initialize());
app.use(passport.session());

// ----- Passport Google Strategy -----
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_SECRET,
      callbackURL: `${process.env.BACKEND_URL}/api/auth/user/googlecallback`,
      passReqToCallback: true,
    },

    async (req, accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;

        // Check if user exists
        const [rows] = await pool.query(
          `SELECT u.user_id, u.username, u.gender, p.profile_pic, p.slug, u.role, u.email, u.session_version 
           FROM users u
           LEFT JOIN user_profile_page p ON u.user_id = p.user_id
           WHERE u.email = ? LIMIT 1`,
          [email],
        );

        let user;

        if (rows.length > 0) {
          user = rows[0];

          await pool.query(
            `UPDATE users
               SET email          = COALESCE(?, email),
                   gender         = ?,
                   google_id      = ?,
                   email_verified = 1,
                   updated_at     = NOW()
             WHERE user_id = ?`,
            [email || null, user.gender || "other", profile.id, user.user_id],
          );
        } else {
          const password = generate_Secure_Token_utils();

          const hash_password = await bcrypt.hash(password, 10);

          const [result] = await pool.query(
            `INSERT INTO users (google_id, password, username, email, gender, role, email_verified)
             VALUES (?, ?, ?, ?, ?, ?, 1)`,
            [
              profile.id,
              hash_password,
              profile.displayName,
              email || null,
              "other",
              "affiliate",
            ],
          );

          const newUserId = result.insertId;
          const profilePic = profile.photos?.[0]?.value || "/public/default.png";

          const safeBase = profile.displayName.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "user";
          const uniqueSlug = `${safeBase}-${Math.floor(1000 + Math.random() * 9000)}`;

          await pool.query(
            `INSERT INTO user_profile_page (user_id, slug, profile_pic) VALUES (?, ?, ?)`,
            [newUserId, uniqueSlug, profilePic]
          );

          user = {
            user_id: newUserId,
            username: profile.displayName,
            email: email || null,
            profile_pic: profilePic,
            slug: uniqueSlug,
            role: "affiliate",
            gender: "other",
            sessionVersion: 0,
          };
        }

        // Refresh role
        const [roleRow] = await pool.query(
          `SELECT role FROM users WHERE user_id = ?`,
          [user.user_id],
        );
        user.role = roleRow[0].role;

        done(null, user);
      } catch (err) {
        console.error("OAuth DB Error:", err);
        done(err);
      }
    },
  ),
);

// ----- Serialize & Deserialize -----
passport.serializeUser((user, done) => {
  done(null, user.user_id); // store only user_id in session
});

passport.deserializeUser(async (id, done) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.user_id, u.username, u.gender, p.profile_pic, p.slug, u.role, u.session_version, u.email, u.google_id 
       FROM users u
       LEFT JOIN user_profile_page p ON u.user_id = p.user_id
       WHERE u.user_id = ?`,
      [id],
    );
    if (rows.length === 0) return done(null, false);
    done(null, rows[0]); // req.user will have full user object
  } catch (err) {
    done(err, null);
  }
});

// Import Routes
import login_register from "./routes/Login_Register.Routes.js";
import Users_Management from "./routes/Users_Management.Routes.js";
import notification from "./routes/Notification.Route.js";
import dashboard from "./routes/Dashboard_Stats.Route.js";
import order_management from "./routes/Order_Management.Routes.js";
import affiliate_management from "./routes/Affiliate_Management.Routes.js";
import link_optimizer from "./routes/Link_Optimizer.Routes.js";
import subscriptions from "./routes/Subscription.Routes.js";
import product_management from "./routes/Product_Management.Routes.js";
import marketing from "./routes/Marketing.Routes.js";
import banners from "./routes/Banner.Routes.js";
import chat from "./routes/Chat.Routes.js";

// Pages Route
import pages from "./routes/Pages_Mangement.Route.js";

//Server Folder
app.use(express.static(join(__dirname, "public")));

app.use(express.static(join(__dirname, "./uploads", "public")));

const allowed_roles = ["admin"];

// Serve private user files
app.get(
  "/private/users/payment_proof/:userId/:filename",
  check_Auth,
  (req, res) => {
    const { userId, filename } = req.params;

    // Make sure the authenticated user can only access their own folder
    const isOwner = req.user.user_id === userId;
    const isAllowedRole = allowed_roles.includes(req.user.role);

    if (!isOwner && !isAllowedRole) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const filePath = join(
      __dirname,
      "./uploads",
      "private",
      "users",
      "payment_proof",
      userId,
      filename,
    );

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return "";
    }

    res.sendFile(filePath);
  },
);

// Api Endpoints

app.use("/api", login_register); //  Login_Register ----------
app.use("/api", Users_Management); //  Users Management ----------
app.use("/api", notification); //  Notification Management ----------
app.use("/api", dashboard); //  Dashboard Stats ----------
app.use("/api", order_management); //  Order Management ----------
app.use("/api", affiliate_management); //  Affiliate Management ----------
app.use("/", link_optimizer); // Link Optimizer (Handle /l/:token at root level)
app.use("/api", subscriptions); // Subscriptions Management ----------
app.use("/api", product_management); // Product Management ----------
app.use("/api", marketing); // Marketing & Newsletter Management ----------
app.use("/api", banners); // Ad Banners Management ----------
app.use("/api", chat); // Chat Management ----------

app.use("/", pages); //  Pages Management ----------

// Celebrate error handler (must be before custom error handler)
app.use(errors());

// ------------------- ERROR HANDLING ------------------- //

// Custom error handling middleware
app.use((err, req, res, next) => {
  // console.log("Global Error---Hit");
  if (isCelebrateError(err)) {
    const errorBody = err.details.get("body");
    const message = errorBody?.details[0]?.message || "Validation failed";

    return res.status(400).json({
      success: false,
      error: "ValidationError",
      message,
    });
  }

  // Handle general server errors
  console.error("Error:", err);

  if (req.originalUrl.startsWith("/api")) {
    // API request → send JSON
    return res.status(500).json({
      success: false,
      error: "ServerError",
      message: err.message || "Internal Server Error",
    });
  }

  // Web request → redirect
  return res.redirect("/Internal_Server_Error");
});

// ------------------- START SERVER ------------------- //

// Use PORT from environment variables or default to 4000

const PORT = process.env.PORT || 8080;

// Start listening on the specified port
server.listen(PORT, "0.0.0.0", () => {
  test_Mail_Connection();
  testConnection();

  console.log(`--->> Server running on port ${PORT}`);
});
