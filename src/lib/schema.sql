-- CreatorSecure Database Schema
-- Run this in Neon SQL Editor after creating your project

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- TABLE 1: Users (accounts and wallets)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE,
    display_name VARCHAR(100),
    role VARCHAR(20) DEFAULT 'client',
    wallet_balance DECIMAL(12, 2) DEFAULT 1000.00,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ============================================
-- TABLE 2: Files (metadata only - lightweight)
-- ============================================
CREATE TABLE IF NOT EXISTS files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(20) NOT NULL,
    category VARCHAR(20) DEFAULT 'vault',
    price DECIMAL(10, 2) DEFAULT 0.00,
    preview_url TEXT,
    original_url TEXT,
    watermark_text VARCHAR(100),
    watermark_opacity DECIMAL(3, 2),
    watermark_rotation INTEGER,
    watermark_repeated BOOLEAN DEFAULT true,
    file_size_bytes BIGINT,
    mime_type VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_files_category ON files(category);
CREATE INDEX IF NOT EXISTS idx_files_owner ON files(owner_id);
CREATE INDEX IF NOT EXISTS idx_files_created ON files(created_at DESC);

-- ============================================
-- TABLE 3: File Content (heavy data - lazy loaded)
-- ============================================
CREATE TABLE IF NOT EXISTS file_content (
    file_id UUID PRIMARY KEY REFERENCES files(id) ON DELETE CASCADE,
    preview_data TEXT,
    original_data TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABLE 4: Purchases (license tracking)
-- ============================================
CREATE TABLE IF NOT EXISTS purchases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    file_id UUID REFERENCES files(id) ON DELETE CASCADE,
    price_paid DECIMAL(10, 2) NOT NULL,
    purchased_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(buyer_id, file_id)
);

CREATE INDEX IF NOT EXISTS idx_purchases_buyer ON purchases(buyer_id);
CREATE INDEX IF NOT EXISTS idx_purchases_file ON purchases(file_id);

-- ============================================
-- TABLE 5: Transactions (wallet history)
-- ============================================
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    description VARCHAR(255),
    reference_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created ON transactions(created_at DESC);

-- ============================================
-- TABLE 6: Audit Logs (security tracking)
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    resource_type VARCHAR(50),
    resource_id UUID,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);

-- ============================================
-- SEED DATA: Demo marketplace items
-- ============================================
INSERT INTO files (name, type, category, price, watermark_text, watermark_opacity, watermark_rotation, watermark_repeated)
VALUES 
    ('Global Tech Trends 2025 Report', 'document', 'market', 299.00, 'PREVIEW', 0.2, -45, true),
    ('Smart Agri-IoT Blueprints', 'image', 'market', 150.00, 'CONFIDENTIAL', 0.5, 0, false),
    ('FinTech Algo Trading Strategy', 'document', 'market', 500.00, 'LICENSED', 0.3, -30, true),
    ('Drone Surveillance Sample', 'video', 'market', 120.00, 'LICENSED FOOTAGE', 0.4, 0, true)
ON CONFLICT DO NOTHING;

-- Success message
SELECT 'Schema created successfully!' as status, COUNT(*) as tables_created 
FROM information_schema.tables 
WHERE table_schema = 'public';
