-- =============================================================================
-- MARRIAGE HALL BOOKING MANAGEMENT SYSTEM - DATABASE SCRIPT
-- Database: marriage_hall_db
-- Target: MySQL 8.0+ / MySQL Workbench
-- =============================================================================

-- 1. Create the Database
CREATE DATABASE IF NOT EXISTS marriage_hall_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE marriage_hall_db;

-- 2. Create the MarriageHallBookings Table
DROP TABLE IF EXISTS MarriageHallBookings;

CREATE TABLE MarriageHallBookings (
    BookingID INT AUTO_INCREMENT PRIMARY KEY,
    CustomerName VARCHAR(100) NOT NULL,
    HallName VARCHAR(100) NOT NULL,
    EventDate DATE NOT NULL,
    HallCapacity INT NOT NULL,
    RentAmount DECIMAL(10,2) NOT NULL,
    BookingStatus VARCHAR(20) NOT NULL,

    -- Table Constraints
    CONSTRAINT chk_hall_capacity CHECK (HallCapacity > 50),
    CONSTRAINT chk_rent_amount CHECK (RentAmount > 0.00),
    CONSTRAINT chk_booking_status CHECK (BookingStatus IN ('PENDING', 'CONFIRMED', 'CANCELLED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Optimization Indexes for Queries and Reports
CREATE INDEX idx_hall_event_date ON MarriageHallBookings (HallName, EventDate);
CREATE INDEX idx_event_date ON MarriageHallBookings (EventDate);
CREATE INDEX idx_hall_capacity ON MarriageHallBookings (HallCapacity);
CREATE INDEX idx_booking_status ON MarriageHallBookings (BookingStatus);

-- 4. Sample Demonstration Data (Future dates for realistic demonstration)
INSERT INTO MarriageHallBookings (CustomerName, HallName, EventDate, HallCapacity, RentAmount, BookingStatus) VALUES
('Rajesh Kumar', 'Grand Palace Convention Center', '2026-12-15', 800, 125000.00, 'CONFIRMED'),
('Priya Sharma', 'Royal Orchid Banquet Hall', '2026-12-20', 350, 65000.00, 'CONFIRMED'),
('Amitabh Verma', 'Shree Krishna Kalyana Mandapam', '2027-01-10', 1200, 180000.00, 'PENDING'),
('Sneha Patel', 'Mayura Grand Convention Hall', '2027-01-18', 450, 85000.00, 'CONFIRMED'),
('Vikramaditya Rao', 'Golden Leaf Luxury Banquets', '2027-02-05', 600, 110000.00, 'CONFIRMED'),
('Ananya Deshmukh', 'Emerald Gardens Marriage Hall', '2027-02-14', 250, 48000.00, 'CANCELLED'),
('Suresh Menon', 'Sapphire Heritage Mandap', '2027-03-01', 500, 95000.00, 'PENDING'),
('Kavita Iyer', 'Venkateshwara Kalyana Mandapam', '2027-03-12', 1000, 150000.00, 'CONFIRMED'),
('Rohan Malhotra', 'Kohinoor Ballroom & Banquets', '2027-04-05', 700, 130000.00, 'CONFIRMED'),
('Divya Nair', 'Lotus Grand Residency Hall', '2027-04-20', 300, 55000.00, 'CANCELLED');

-- 5. Verification Queries
SELECT * FROM MarriageHallBookings ORDER BY EventDate ASC;

-- Summary counts by status
SELECT BookingStatus, COUNT(*) AS TotalBookings, SUM(RentAmount) AS TotalRevenue
FROM MarriageHallBookings
GROUP BY BookingStatus;
