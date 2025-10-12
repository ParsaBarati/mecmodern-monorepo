-- Admin User Seed File
-- This file creates the default admin user
-- The password 'admin123' is already hashed using bcryptjs with salt rounds 10

-- Create users table if not exists
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    "isActive" BOOLEAN DEFAULT TRUE,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert admin user
-- Password: admin123 (hashed with bcryptjs, salt rounds: 10)
INSERT INTO users (username, password, email, role, "isActive")
VALUES (
    'admin',
    '$2a$10$rBV2kHj0ZcSNE5MMxsHjp.HnQfK5q8BnKjXK5x8HgDqF6XQ7JZE8O',
    'admin@elevator.com',
    'admin',
    TRUE
)
ON CONFLICT (username) DO NOTHING;

-- Verify admin user was created
SELECT id, username, email, role, "isActive", "createdAt" 
FROM users 
WHERE username = 'admin';

