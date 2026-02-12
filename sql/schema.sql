CREATE DATABASE IF NOT EXISTS nadsoft_business CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nadsoft_business;

CREATE TABLE IF NOT EXISTS businesses (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    address VARCHAR(255) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ratings (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    business_id INT UNSIGNED NOT NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    rating DECIMAL(2,1) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ratings_business FOREIGN KEY (business_id)
        REFERENCES businesses(id)
        ON DELETE CASCADE,
    INDEX idx_ratings_business (business_id),
    INDEX idx_ratings_email (email),
    INDEX idx_ratings_phone (phone)
) ENGINE=InnoDB;
