-- ============================================================
--  CRM HCP Module  –  MySQL / XAMPP database setup
--  Run this in phpMyAdmin (SQL tab) OR mysql CLI
--  before starting the FastAPI backend.
-- ============================================================

-- 1. Create the database (UTF-8, full unicode support)
CREATE DATABASE IF NOT EXISTS crm_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE crm_db;

-- ============================================================
-- 2. Tables  (SQLAlchemy / FastAPI will CREATE these on start-up
--    automatically via  Base.metadata.create_all().
--    This script is provided as a manual reference / seed.)
-- ============================================================

CREATE TABLE IF NOT EXISTS hcps (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    specialty   VARCHAR(255),
    institution VARCHAR(255),
    email       VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS interactions (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    hcp_id           INT,
    interaction_type ENUM('Meeting','Call','Email','Other'),
    date             DATETIME,
    time             VARCHAR(10),
    attendees        JSON,
    topics           JSON,
    summary          TEXT,
    sentiment        ENUM('Positive','Neutral','Negative'),
    outcomes         TEXT,
    followup_actions TEXT,
    materials        JSON,
    created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (hcp_id) REFERENCES hcps(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 3. Optional: seed HCP sample data for testing
-- ============================================================
INSERT IGNORE INTO hcps (id, name, specialty, institution, email) VALUES
(1, 'Dr. Ananya Sharma',  'Cardiology',     'Apollo Hospital',   'ananya@apollo.com'),
(2, 'Dr. Ravi Kumar',     'Neurology',      'Fortis Hospital',   'ravi@fortis.com'),
(3, 'Dr. Priya Menon',    'Oncology',       'AIIMS Delhi',       'priya@aiims.in'),
(4, 'Dr. Suresh Iyer',    'Orthopedics',    'Manipal Hospital',  'suresh@manipal.com'),
(5, 'Dr. Deepa Nair',     'Endocrinology',  'Medanta Hospital',  'deepa@medanta.com');

-- ============================================================
-- 4. Verify
-- ============================================================
SELECT 'Database setup complete ✅' AS status;
SHOW TABLES;
