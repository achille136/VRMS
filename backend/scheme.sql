CREATE DATABASE IF NOT EXISTS VRS;
USE VRS;

CREATE TABLE IF NOT EXISTS `user` (
    userId INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    gender ENUM('male','female') NOT NULL,
    role ENUM('admin','customer') NOT NULL DEFAULT 'customer'
);

CREATE TABLE IF NOT EXISTS vehicle (
    vehicleId INT AUTO_INCREMENT PRIMARY KEY,
    plate_number VARCHAR(20) NOT NULL UNIQUE,
    brand VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    year YEAR NOT NULL,
    vehicle_type VARCHAR(50) NOT NULL,
    purchase_price DECIMAL(12,2) NOT NULL,
    status ENUM('Available','Reserved','Rented','Maintenance') DEFAULT 'Available'
);

CREATE TABLE IF NOT EXISTS customer (
    customerId INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    national_ID VARCHAR(30) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) UNIQUE,
    address TEXT,
    vehicleId INT,
    FOREIGN KEY (vehicleId) REFERENCES vehicle(vehicleId) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS reservation_rental (
    reserveId INT AUTO_INCREMENT PRIMARY KEY,
    reservation_date DATE NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reservation_status ENUM('Reserved','Rented','Returned','Cancelled') DEFAULT 'Reserved'
);

INSERT INTO `user` (username, password, gender, role)
SELECT 'admin', '$2a$10$C1ylJ3pu0ve5ofc2ymdMCu2gmz4lBx95NKaaYq/apGFkZXF9Gvfju', 'male', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM `user` WHERE username = 'admin');
password ni 12345678