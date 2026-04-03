-- MIGRATION SCRIPT FOR SUBSCRIPTION SYSTEM

-- 1. Ensure Plan Limits and Proper Pricing in Plans
ALTER TABLE subscription_plans 
ADD COLUMN IF NOT EXISTS price_quarterly DECIMAL(10, 2) AFTER price_monthly,
ADD COLUMN IF NOT EXISTS plan_limits JSON AFTER features;

-- 2. Fix Requests Schema
-- Remove old singular column if it exists and add the new plural logic
-- This handles cases where people had 'payment_proof_image' before
ALTER TABLE subscription_requests DROP COLUMN IF EXISTS payment_proof_image;
ALTER TABLE subscription_requests DROP COLUMN IF EXISTS contact_email;

-- Add required columns with standardized ENUMs
-- Note: 'billing_cycle' is critical for automated membership duration
ALTER TABLE subscription_requests 
ADD COLUMN IF NOT EXISTS billing_cycle ENUM('monthly', 'quarterly', 'yearly') NOT NULL AFTER plan_id,
ADD COLUMN IF NOT EXISTS payment_method ENUM('esewa', 'khalti', 'bank_transfer') NOT NULL AFTER amount_paid,
ADD COLUMN IF NOT EXISTS payment_proof_images JSON NOT NULL AFTER payment_method;

-- Ensure payment_proof_images is JSON even if it already existed
ALTER TABLE subscription_requests MODIFY COLUMN payment_proof_images JSON NOT NULL;

-- 3. Ensure User Subscriptions handles the sync correctly
CREATE TABLE IF NOT EXISTS user_subscriptions (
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
    FOREIGN KEY (plan_id) REFERENCES subscription_plans(plan_id) ON DELETE CASCADE
);
