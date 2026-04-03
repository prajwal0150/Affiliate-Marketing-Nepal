DROP DATABASE IF EXISTS affiliate_nepal;
CREATE DATABASE IF NOT EXISTS affiliate_nepal;

USE affiliate_nepal;

CREATE TABLE users (
    -- allows very large positive IDs (up to 18 quintillion)
    user_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    gender ENUM("male", "female", "other") DEFAULT "other",
    email VARCHAR(100) UNIQUE NOT NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    password VARCHAR(255) NOT NULL,
    pass_attempts int NULL DEFAULT 0,
    role ENUM('admin', 'affiliate') DEFAULT 'affiliate',
    status ENUM('locked', 'banned', 'active', 'suspend') DEFAULT 'active',
    lock_reason VARCHAR(250) DEFAULT "N/A",
    status_until DATETIME DEFAULT NULL,
    method ENUM('app', 'email') DEFAULT NULL,
    is_2fa_enabled BOOLEAN DEFAULT FALSE,
    secret VARCHAR (250) NULL,
    google_id VARCHAR(250) NULL,
    session_version INT UNSIGNED DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE user_tokens (
    token_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    token VARCHAR(255) NOT NULL,
    token_type ENUM(
        'password_reset',
        'email_verification',
        '2fa_setup_verification',
        '2fa_login_verification',
        "2fa_disable",
        'other'
    ) DEFAULT 'other',
    expires_at DATETIME NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_tokens_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE sessions (
    id VARCHAR(128) NOT NULL PRIMARY KEY,
    data TEXT NOT NULL,
    expires BIGINT NOT NULL
);

CREATE TABLE products (
    product_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    discount DECIMAL(5, 2) DEFAULT 0.00,
    stock INT DEFAULT 0,
    tags JSON DEFAULT NULL,
    status ENUM('active', 'inactive', 'out_of_stock') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);


CREATE TABLE media (
    media_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT UNSIGNED NOT NULL,
    url VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);



CREATE TABLE website_ads_banners (
    banner_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    text_content TEXT,
    image_url VARCHAR(255),
    button_text VARCHAR(100),
    button_link VARCHAR(255),
    display_order INT DEFAULT 0,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE user_profile_page(
    user_profile_page_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    cover_image VARCHAR(255) NULL,
    profile_pic VARCHAR(255) NULL,
    ad_banner_image VARCHAR(255) NULL,
    bio TEXT NULL,
    social_links JSON NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

ALTER TABLE
    sessions
ADD
    COLUMN user_agent VARCHAR(255) NULL
AFTER
    data,
ADD
    COLUMN ip_address VARCHAR(45) NULL
AFTER
    user_agent,
ADD
    COLUMN user_id BIGINT UNSIGNED NUll;


-- CART TABLE
CREATE TABLE carts (
    cart_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NOT NULL,
    quantity INT UNSIGNED DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_carts_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_carts_product FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);


-- Orders table
CREATE TABLE orders (
    order_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NULL,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    -- e.g., 'ORD-2024-001234'
    status ENUM(
        'pending',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
        'refunded'
    ) DEFAULT 'pending',
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    payment_method ENUM('cod', 'esewa', 'khalti', 'bank_transfer') DEFAULT 'cod',
    subtotal DECIMAL(10, 2) NOT NULL,
    -- Sum of all items
    discount DECIMAL(10, 2) DEFAULT 0.00,
    -- Coupon/promo discount
    shipping_charge DECIMAL(10, 2) DEFAULT 100.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    -- Final amount to pay
    -- Shipping Address
    shipping_full_name VARCHAR(255) NOT NULL,
    shipping_phone VARCHAR(20) NOT NULL,
    shipping_secondary_phone VARCHAR(20) NULL,
    shipping_email VARCHAR(255),
    shipping_address_line1 VARCHAR(255) NOT NULL,
    shipping_city VARCHAR(100) NOT NULL,
    shipping_state VARCHAR(100) NOT NULL,


    -- Internal notes
    tracking_number VARCHAR(100),
    -- Shipping tracking number
    courier_name VARCHAR(100),
    -- Delivery partner name
    estimated_delivery_date DATE,
    delivered_at TIMESTAMP NULL,
    cancelled_at TIMESTAMP NULL,
    cancellation_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
        INDEX idx_user (user_id),
        INDEX idx_status (status),
        INDEX idx_payment_status (payment_status),
        INDEX idx_order_number (order_number),
        INDEX idx_created (created_at)
);

-- Order Items table
CREATE TABLE order_items (
    order_item_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    -- Price per unit at time of order
    discount_percent DECIMAL(5, 2) DEFAULT 0.00,
    -- Discount at time of order
    subtotal DECIMAL(10, 2) NOT NULL,
    -- (unit_price - discount) * quantity
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE RESTRICT,
    INDEX idx_order (order_id),
    INDEX idx_product (product_id)
);

CREATE TABLE order_media (
    media_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT UNSIGNED NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    INDEX idx_order (order_id)
);

CREATE TABLE notifications (
    notification_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    -- receiver
    user_id BIGINT UNSIGNED NOT NULL,
    -- content
    title VARCHAR(150) NOT NULL,
    description VARCHAR(500) NOT NULL,
    link VARCHAR(255) DEFAULT NULL,
    -- ui related
    icon VARCHAR(50) DEFAULT NULL,
    type ENUM(
        'order',
        'payment',
        'system',
        'profile',
        'announcement',
        'security',
        'promotion',
        'message'
    ) DEFAULT 'system',
    -- status
    is_seen BOOLEAN DEFAULT FALSE,
    seen_at DATETIME DEFAULT NULL,
    -- optional: who/what triggered it
    source_type ENUM('system', 'admin', 'user') DEFAULT 'system',
    source_id BIGINT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE newsletter_subscribers (
    email VARCHAR(255) NOT NULL UNIQUE,
    user_id BIGINT UNSIGNED NULL,
    status ENUM('subscribed', 'unsubscribed') DEFAULT 'subscribed',
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    unsubscribed_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
);

-- External Affiliate Products Table (Links to other sites)
CREATE TABLE affiliate_external_products (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    product_link TEXT NOT NULL,
    provider_name VARCHAR(100),
    price DECIMAL(10, 2),
    image_url VARCHAR(500),
    clicks INT UNSIGNED DEFAULT 0,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- External Product Clicks Tracking
CREATE TABLE affiliate_product_clicks (
    click_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT UNSIGNED NOT NULL,
    user_ip VARCHAR(45), -- For basic uniqueness if needed later
    clicked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES affiliate_external_products(id) ON DELETE CASCADE
);

-- Trigger to increment clicks in main table
DELIMITER //
CREATE TRIGGER after_click_insert
AFTER INSERT ON affiliate_product_clicks
FOR EACH ROW
BEGIN
    UPDATE affiliate_external_products 
    SET clicks = clicks + 1 
    WHERE id = NEW.product_id;
END;
//
DELIMITER ;

-- URL Shortener / Link Optimizer Table
CREATE TABLE url_shortener (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    original_url TEXT NOT NULL,
    short_token VARCHAR(20) UNIQUE NOT NULL,
    clicks INT UNSIGNED DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_short_token (short_token)
);

-- Subscription Plans Table
CREATE TABLE subscription_plans (
    plan_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price_monthly DECIMAL(10, 2) NOT NULL,
    price_quarterly DECIMAL(10, 2), -- 3 months
    price_yearly DECIMAL(10, 2) NOT NULL,
    features JSON, -- e.g., ["Unlimited Links", "Custom Theme"]
    plan_limits JSON, -- e.g., {"max_links": 50, "max_products": 20, "can_customize": true}
    discount_percent DECIMAL(5,2) DEFAULT 0.00,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Subscription Purchase Requests (Pending Verification)
CREATE TABLE subscription_requests (
    request_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    plan_id INT UNSIGNED NOT NULL,
    billing_cycle ENUM('monthly', 'quarterly', 'yearly') NOT NULL,
    amount_paid DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('esewa', 'khalti', 'bank_transfer') NOT NULL,
    payment_proof_images JSON NOT NULL, -- List of paths
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    admin_note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES subscription_plans(plan_id) ON DELETE CASCADE
);

-- Active User Subscriptions
CREATE TABLE user_subscriptions (
    subscription_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED UNIQUE NOT NULL,
    plan_id INT UNSIGNED NOT NULL,
    billing_cycle ENUM('monthly', 'quarterly', 'yearly') NOT NULL,
    amount_paid DECIMAL(10, 2) NOT NULL,
    start_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    status ENUM('active', 'expired', 'cancelled') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES subscription_plans(plan_id) ON DELETE CASCADE,
    INDEX idx_user_subs (user_id),
    INDEX idx_expiry (expiry_date)
);

-- Real-time Chat Messages
CREATE TABLE chat_messages (
    message_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    sender_id BIGINT UNSIGNED NOT NULL,
    receiver_id BIGINT UNSIGNED NOT NULL, -- Specific recipient (either an admin or an affiliate)
    message_text TEXT,
    message_type ENUM('text', 'image', 'system') DEFAULT 'text',
    file_url VARCHAR(255) NULL, -- For image uploads
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_convo (sender_id, receiver_id),
    INDEX idx_created (created_at)
);
