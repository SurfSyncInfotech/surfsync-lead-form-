CREATE DATABASE IF NOT EXISTS surfsync_leads CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE surfsync_leads;

CREATE TABLE IF NOT EXISTS leads (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  service ENUM('website','app') NOT NULL,
  project_type VARCHAR(80) NULL,
  budget VARCHAR(60) NULL,
  timeline VARCHAR(60) NULL,
  existing_status VARCHAR(80) NULL,
  requirements TEXT NULL,
  phone_verified TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('started','verified','completed') NOT NULL DEFAULT 'started',
  utm_source VARCHAR(120) NULL,
  utm_medium VARCHAR(120) NULL,
  utm_campaign VARCHAR(190) NULL,
  utm_content VARCHAR(190) NULL,
  ip_address VARCHAR(64) NULL,
  user_agent VARCHAR(255) NULL,
  crm_synced TINYINT(1) NOT NULL DEFAULT 0,
  crm_response TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_phone (phone),
  INDEX idx_status (status),
  INDEX idx_created (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS otp_requests (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  phone VARCHAR(15) NOT NULL,
  otp_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  verified TINYINT(1) NOT NULL DEFAULT 0,
  ip_address VARCHAR(64) NULL,
  sms_response TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_phone_created (phone, created_at)
) ENGINE=InnoDB;

-- Preferred call time and voice note (a separate table, so `leads` is untouched)
CREATE TABLE IF NOT EXISTS lead_extras (
  lead_id INT UNSIGNED PRIMARY KEY,
  call_date DATE NULL,
  call_slot VARCHAR(40) NULL,
  voice_file VARCHAR(60) NULL,
  services VARCHAR(20) NULL,
  project_types VARCHAR(500) NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
