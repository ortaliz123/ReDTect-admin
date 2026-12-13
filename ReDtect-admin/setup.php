<?php
$conn = mysqli_connect("localhost", "root", "");
if (!$conn) {
  die("MySQL is not running in XAMPP. Start MySQL first.");
}

$sql = "
CREATE DATABASE IF NOT EXISTS redtect_db;
USE redtect_db;

DROP TABLE IF EXISTS admins;
CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL
);
INSERT INTO admins (email, password, full_name) VALUES
('admin@redtect.ph', 'admin123', 'System Admin');

DROP TABLE IF EXISTS accounts;
CREATE TABLE accounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  initials VARCHAR(5) NOT NULL,
  name VARCHAR(100) NOT NULL,
  contact VARCHAR(100) NOT NULL,
  role ENUM('Farmer', 'Technician') NOT NULL,
  office VARCHAR(150) NOT NULL,
  status ENUM('Active', 'Pending approval', 'Inactive') DEFAULT 'Active',
  last_login VARCHAR(50) DEFAULT 'Not yet'
);
INSERT INTO accounts (initials, name, contact, role, office, status, last_login) VALUES
('JD', 'Juan Dela Cruz', '09XX XXX XXXX', 'Farmer', 'Brgy. Felisa, Bacolod', 'Active', 'Today, 8:42 AM'),
('MS', 'Maria Santos', 'maria@agency.gov.ph', 'Technician', 'Negros Occidental', 'Pending approval', 'Not yet'),
('RV', 'Rosa Villanueva', '09XX XXX XXXX', 'Farmer', 'Brgy. Felisa, Bacolod', 'Active', 'Nov 30, 4:10 PM'),
('AR', 'Ana Reyes', 'ana@sra.gov.ph', 'Technician', 'SRA Extension Office', 'Pending approval', 'Not yet'),
('PL', 'Pedro Lacson', '09XX XXX XXXX', 'Farmer', 'Brgy. Felisa, Bacolod', 'Active', 'Nov 29, 9:05 AM'),
('LG', 'Liza Gonzaga', '09XX XXX XXXX', 'Farmer', 'Brgy. Felisa, Bacolod', 'Active', 'Nov 28, 10:15 AM'),
('CM', 'Carlo Mendoza', '09XX XXX XXXX', 'Farmer', 'Brgy. Felisa, Bacolod', 'Inactive', 'Nov 12, 3:40 PM'),
('DT', 'Dan Torres', 'dan@philsurin.org', 'Technician', 'PHILSURIN', 'Inactive', 'Oct 30, 2:20 PM');

DROP TABLE IF EXISTS approvals;
CREATE TABLE approvals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  initials VARCHAR(5) NOT NULL,
  name VARCHAR(100) NOT NULL,
  office VARCHAR(150) NOT NULL,
  submitted VARCHAR(50) NOT NULL
);
INSERT INTO approvals (initials, name, office, submitted) VALUES
('MS', 'Maria Santos', 'Negros Occidental', 'Submitted Dec 1'),
('AR', 'Ana Reyes', 'SRA Extension Office', 'Submitted Nov 30'),
('MD', 'Mark Dizz', 'PHILSURIN · Murcia', 'Submitted Nov 29');

DROP TABLE IF EXISTS activities;
CREATE TABLE activities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  time VARCHAR(30) NOT NULL,
  actor VARCHAR(100) NOT NULL,
  action VARCHAR(255) NOT NULL,
  type ENUM('Sync', 'Login', 'Account', 'Security') NOT NULL
);
INSERT INTO activities (time, actor, action, type) VALUES
('8:45 AM', 'Juan Dela Cruz', 'Uploaded 3 observations', 'Sync'),
('8:42 AM', 'Juan Dela Cruz', 'Signed in from Android', 'Login'),
('7:55 AM', 'Maria Santos', 'Registration submitted', 'Account'),
('Nov 30', 'Admin', 'Created Liza Gonzaga', 'Account'),
('Nov 30', 'Rosa Villanueva', 'Uploaded 5 observations', 'Sync'),
('Nov 29', 'Unknown', '3 failed login attempts', 'Security');

DROP TABLE IF EXISTS records;
CREATE TABLE records (
  id VARCHAR(20) PRIMARY KEY,
  user VARCHAR(100) NOT NULL,
  location VARCHAR(150) NOT NULL,
  stage VARCHAR(100) NOT NULL,
  risk ENUM('High', 'Moderate', 'Low') NOT NULL,
  sync ENUM('Synced', 'Pending', 'Failed') NOT NULL
);
INSERT INTO records (id, user, location, stage, risk, sync) VALUES
('REC-001', 'Juan Dela Cruz', 'Bacolod City (10.6713° N)', 'Adult Female + Egg Sacs', 'High', 'Synced'),
('REC-002', 'Rosa Villanueva', 'Talisay City (10.7374° N)', '3rd-Instar Nymph', 'High', 'Synced'),
('REC-003', 'Liza Gonzaga', 'Silay City (10.7958° N)', 'Adult + Sooty Mold', 'High', 'Synced'),
('REC-004', 'Pedro Morales', 'Victorias City (10.8965° N)', '2nd-Instar Nymph', 'Moderate', 'Synced'),
('REC-005', 'Elena Bautista', 'La Carlota City (10.4221° N)', '2nd-Instar Nymph', 'Moderate', 'Synced'),
('REC-006', 'Juan Dela Cruz', 'Murcia (10.6050° N)', '1st-Instar Crawler', 'Moderate', 'Pending'),
('REC-007', 'Rosa Villanueva', 'Bago City (10.5388° N)', 'Early Egg Cluster', 'Low', 'Pending'),
('REC-008', 'Pedro Morales', 'Cadiz City (10.9468° N)', 'Early Egg Cluster', 'Low', 'Failed');
";

if (mysqli_multi_query($conn, $sql)) {
  while (mysqli_next_result($conn)) {;}
  echo "<h2 style='color:green;font-family:sans-serif;'>Database redtect_db and all 5 tables restored successfully!</h2>";
  echo "<p><a href='index.html'>Go to Login Page</a></p>";
} else {
  echo "<h2 style='color:red;'>Error: " . mysqli_error($conn) . "</h2>";
}
?>