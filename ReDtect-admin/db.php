<?php
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "redtect_db";

$conn = @mysqli_connect($host, $user, $pass);
if (!$conn) {
  http_response_code(500);
  die(json_encode(["success" => false, "message" => "MySQL is not running in XAMPP. Start MySQL first."]));
}

mysqli_query($conn, "CREATE DATABASE IF NOT EXISTS `$dbname`");
mysqli_select_db($conn, $dbname);
mysqli_set_charset($conn, "utf8mb4");

// 1. Admins Table
mysqli_query($conn, "CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL
)");
mysqli_query($conn, "INSERT IGNORE INTO admins (id, email, password, full_name) VALUES (1, 'admin@redtect.ph', 'admin123', 'System Admin')");

// 2. User Accounts Table
$hasContact = mysqli_query($conn, "SHOW COLUMNS FROM accounts LIKE 'contact'");
if ($hasContact && mysqli_num_rows($hasContact) === 0) {
  mysqli_query($conn, "DROP TABLE accounts");
}

mysqli_query($conn, "CREATE TABLE IF NOT EXISTS accounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  initials VARCHAR(5) NOT NULL,
  name VARCHAR(100) NOT NULL,
  contact VARCHAR(100) NOT NULL,
  role ENUM('Farmer', 'Technician') NOT NULL,
  office VARCHAR(150) NOT NULL,
  status ENUM('Active', 'Pending approval', 'Inactive') DEFAULT 'Active',
  last_login VARCHAR(50) DEFAULT 'Not yet'
)");

$accCount = mysqli_fetch_row(mysqli_query($conn, "SELECT COUNT(*) FROM accounts"))[0];
if ($accCount == 0) {
  mysqli_query($conn, "INSERT INTO accounts (initials, name, contact, role, office, status, last_login) VALUES
    ('JD', 'Juan Dela Cruz', '09XX XXX XXXX', 'Farmer', 'Brgy. Felisa, Bacolod', 'Active', 'Today, 8:42 AM'),
    ('MS', 'Maria Santos', 'maria@agency.gov.ph', 'Technician', 'Negros Occidental', 'Pending approval', 'Not yet'),
    ('RV', 'Rosa Villanueva', '09XX XXX XXXX', 'Farmer', 'Brgy. Felisa, Bacolod', 'Active', 'Nov 30, 4:10 PM'),
    ('AR', 'Ana Reyes', 'ana@sra.gov.ph', 'Technician', 'SRA Extension Office', 'Pending approval', 'Not yet'),
    ('PL', 'Pedro Lacson', '09XX XXX XXXX', 'Farmer', 'Brgy. Felisa, Bacolod', 'Active', 'Nov 29, 9:05 AM'),
    ('LG', 'Liza Gonzaga', '09XX XXX XXXX', 'Farmer', 'Brgy. Felisa, Bacolod', 'Active', 'Nov 28, 10:15 AM'),
    ('CM', 'Carlo Mendoza', '09XX XXX XXXX', 'Farmer', 'Brgy. Felisa, Bacolod', 'Inactive', 'Nov 12, 3:40 PM'),
    ('DT', 'Dan Torres', 'dan@philsurin.org', 'Technician', 'PHILSURIN', 'Inactive', 'Oct 30, 2:20 PM')");
}

// 3. Technician Approvals Table
$hasAppStatus = mysqli_query($conn, "SHOW COLUMNS FROM approvals LIKE 'status'");
if ($hasAppStatus && mysqli_num_rows($hasAppStatus) === 0) {
  mysqli_query($conn, "DROP TABLE approvals");
}

mysqli_query($conn, "CREATE TABLE IF NOT EXISTS approvals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  initials VARCHAR(5) NOT NULL,
  name VARCHAR(100) NOT NULL,
  office VARCHAR(150) NOT NULL,
  area VARCHAR(100) NOT NULL,
  employee_id VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL,
  submitted VARCHAR(60) NOT NULL,
  status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
  chk_domain TINYINT(1) DEFAULT 1,
  chk_empid TINYINT(1) DEFAULT 1,
  chk_org TINYINT(1) DEFAULT 0
)");

$appCount = mysqli_fetch_row(mysqli_query($conn, "SELECT COUNT(*) FROM approvals"))[0];
if ($appCount == 0) {
  mysqli_query($conn, "INSERT INTO approvals (initials, name, office, area, employee_id, email, submitted, status, chk_domain, chk_empid, chk_org) VALUES
    ('MS', 'Maria Santos', 'Agri Extension Office', 'Negros Occidental', 'TC-2026-014', 'maria@agency.gov.ph', 'Dec 1, 2026 · 7:52 AM', 'Pending', 1, 1, 0),
    ('AR', 'Ana Reyes', 'SRA Extension Office', 'Bacolod City', 'TC-2026-015', 'ana@sra.gov.ph', 'Nov 30, 2026 · 1:05 PM', 'Pending', 1, 1, 1),
    ('MD', 'Mark Diaz', 'PHILSURIN', 'Murcia', 'TC-2026-016', 'mark@philsurin.org', 'Nov 29, 2026 · 9:40 AM', 'Pending', 1, 0, 0),
    ('JD', 'Juan Dela Cruz', 'SRA Extension Office', 'Bacolod City', 'TC-2026-009', 'juan@sra.gov.ph', 'Nov 20, 2026 · 8:15 AM', 'Approved', 1, 1, 1),
    ('LG', 'Liza Gonzaga', 'Agri Office · Silay', 'Silay City', 'TC-2026-010', 'liza@agency.gov.ph', 'Nov 21, 2026 · 10:20 AM', 'Approved', 1, 1, 1),
    ('EB', 'Elena Bautista', 'PHILSURIN · La Granja', 'La Carlota City', 'TC-2026-011', 'elena@philsurin.org', 'Nov 22, 2026 · 2:10 PM', 'Approved', 1, 1, 1),
    ('RM', 'Ramon Mercado', 'SRA Extension Office', 'Talisay City', 'TC-2026-012', 'ramon@sra.gov.ph', 'Nov 24, 2026 · 4:00 PM', 'Approved', 1, 1, 1),
    ('CS', 'Clarissa Soriano', 'Agri Extension Office', 'Victorias City', 'TC-2026-013', 'clarissa@agency.gov.ph', 'Nov 25, 2026 · 11:30 AM', 'Approved', 1, 1, 1),
    ('NV', 'Noel Vergara', 'Independent Applicant', 'Cadiz City', 'UNVERIFIED', 'noel.v@gmail.com', 'Nov 18, 2026 · 3:45 PM', 'Rejected', 0, 0, 0)");
}

// 4. User Logs Table
$hasDevice = mysqli_query($conn, "SHOW COLUMNS FROM activities LIKE 'device'");
if ($hasDevice && mysqli_num_rows($hasDevice) === 0) {
  mysqli_query($conn, "DROP TABLE activities");
}

mysqli_query($conn, "CREATE TABLE IF NOT EXISTS activities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  time VARCHAR(40) NOT NULL,
  actor VARCHAR(100) NOT NULL,
  role VARCHAR(50) DEFAULT 'Admin',
  type ENUM('Sync', 'Login', 'Account', 'Security') NOT NULL,
  action VARCHAR(255) NOT NULL,
  device VARCHAR(50) DEFAULT 'Web',
  date_group VARCHAR(30) DEFAULT 'Nov 28 - Dec 1'
)");

$actCount = mysqli_fetch_row(mysqli_query($conn, "SELECT COUNT(*) FROM activities"))[0];
if ($actCount == 0) {
  mysqli_query($conn, "INSERT INTO activities (time, actor, role, type, action, device, date_group) VALUES
    ('Dec 1 · 8:45 AM', 'Juan Dela Cruz', 'Farmer', 'Sync', 'Uploaded 3 observations', 'Android', 'Nov 28 - Dec 1'),
    ('Dec 1 · 8:42 AM', 'Juan Dela Cruz', 'Farmer', 'Login', 'Signed in', 'Android', 'Nov 28 - Dec 1'),
    ('Dec 1 · 7:55 AM', 'Maria Santos', 'Technician', 'Account', 'Registration submitted for approval', 'Android', 'Nov 28 - Dec 1'),
    ('Nov 30 · 5:12 PM', 'Admin', 'Admin', 'Account', 'Approved account for Ana Reyes', 'Web', 'Nov 28 - Dec 1'),
    ('Nov 30 · 4:12 PM', 'Rosa Villanueva', 'Farmer', 'Sync', 'Uploaded 5 observations', 'Android', 'Nov 28 - Dec 1'),
    ('Nov 29 · 6:02 PM', 'Ana Reyes', 'Technician', 'Login', 'Signed in to dashboard', 'Android', 'Nov 28 - Dec 1'),
    ('Nov 29 · 3:30 PM', 'Unknown', '—', 'Security', '3 failed login attempts', 'Android', 'Nov 28 - Dec 1'),
    ('Nov 29 · 9:06 AM', 'Pedro Lacson', 'Farmer', 'Sync', 'Uploaded 2 observations', 'Android', 'Nov 28 - Dec 1'),
    ('Nov 28 · 2:45 PM', 'Admin', 'Admin', 'Account', 'Rejected request from Dan Torres', 'Web', 'Nov 28 - Dec 1'),
    ('Nov 28 · 10:15 AM', 'Liza Gonzaga', 'Farmer', 'Login', 'Password reset completed', 'Android', 'Nov 28 - Dec 1')");
}

// 5. Synchronized Records Table (Upgraded with captured, block, gps, detections)
$hasBlock = mysqli_query($conn, "SHOW COLUMNS FROM records LIKE 'block'");
if ($hasBlock && mysqli_num_rows($hasBlock) === 0) {
  mysqli_query($conn, "DROP TABLE records");
}

mysqli_query($conn, "CREATE TABLE IF NOT EXISTS records (
  id VARCHAR(20) PRIMARY KEY,
  captured VARCHAR(40) NOT NULL,
  user VARCHAR(100) NOT NULL,
  block VARCHAR(80) NOT NULL,
  gps VARCHAR(60) NOT NULL,
  detections VARCHAR(150) NOT NULL,
  risk ENUM('High', 'Moderate', 'Low') NOT NULL,
  sync ENUM('Synced', 'Pending', 'Failed') NOT NULL,
  date_group VARCHAR(30) DEFAULT 'Nov 25 - Dec 1'
)");

$recCount = mysqli_fetch_row(mysqli_query($conn, "SELECT COUNT(*) FROM records"))[0];
if ($recCount == 0) {
  mysqli_query($conn, "INSERT INTO records (id, captured, user, block, gps, detections, risk, sync, date_group) VALUES
    ('R-1048', 'Dec 1, 8:42 AM', 'Juan Dela Cruz', 'Felisa · A', '10.67N 122.95E', 'Egg sac, Nymph, +1', 'High', 'Synced', 'Nov 25 - Dec 1'),
    ('R-1047', 'Dec 1, 8:15 AM', 'Juan Dela Cruz', 'Felisa · A', '10.67N 122.95E', 'Nymph, Adult', 'High', 'Pending', 'Nov 25 - Dec 1'),
    ('R-1046', 'Nov 30, 4:10 PM', 'Rosa Villanueva', 'Felisa · B', '10.68N 122.96E', 'Nymph, Yellowing', 'Moderate', 'Synced', 'Nov 25 - Dec 1'),
    ('R-1045', 'Nov 30, 3:50 PM', 'Rosa Villanueva', 'Felisa · B', '10.68N 122.96E', 'Egg sac', 'Moderate', 'Synced', 'Nov 25 - Dec 1'),
    ('R-1044', 'Nov 29, 9:25 AM', 'Pedro Lacson', 'Felisa · C', '10.69N 122.94E', 'Sooty mold', 'Low', 'Synced', 'Nov 25 - Dec 1'),
    ('R-1043', 'Nov 29, 9:10 AM', 'Pedro Lacson', 'Felisa · C', '10.69N 122.94E', 'None', 'Low', 'Failed', 'Nov 25 - Dec 1'),
    ('R-1042', 'Nov 28, 10:15 AM', 'Liza Gonzaga', 'Felisa · D', '10.67N 122.93E', 'Nymph, Adult', 'High', 'Synced', 'Nov 25 - Dec 1'),
    ('R-1041', 'Nov 27, 2:30 PM', 'Carlos Mendoza', 'Felisa · D', '10.67N 122.93E', 'Egg sac, Yellowing', 'Moderate', 'Pending', 'Nov 25 - Dec 1')");
}
?>