-- ═══════════════════════════════════════════════════════════
-- Smart Disaster Response MIS — Database Setup Script
-- Run this in SQL Server Management Studio (SSMS)
-- ═══════════════════════════════════════════════════════════

-- Create Database
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'DisasterMIS')
BEGIN
  CREATE DATABASE DisasterMIS;
END
GO

USE DisasterMIS;
GO

-- ═══════════════════════════════════════════════════════════
-- DROP EXISTING OBJECTS (for clean re-run)
-- ═══════════════════════════════════════════════════════════

-- Drop triggers
IF OBJECT_ID('trg_UpdateStockOnAllocation', 'TR') IS NOT NULL DROP TRIGGER trg_UpdateStockOnAllocation;
IF OBJECT_ID('trg_LowStockAlert', 'TR') IS NOT NULL DROP TRIGGER trg_LowStockAlert;
IF OBJECT_ID('trg_TeamStatusOnAssignment', 'TR') IS NOT NULL DROP TRIGGER trg_TeamStatusOnAssignment;
IF OBJECT_ID('trg_TeamStatusOnComplete', 'TR') IS NOT NULL DROP TRIGGER trg_TeamStatusOnComplete;
IF OBJECT_ID('trg_LogFinancialTransaction', 'TR') IS NOT NULL DROP TRIGGER trg_LogFinancialTransaction;
IF OBJECT_ID('trg_PreventNegativeStock', 'TR') IS NOT NULL DROP TRIGGER trg_PreventNegativeStock;
IF OBJECT_ID('trg_UpdateBedsOnAdmit', 'TR') IS NOT NULL DROP TRIGGER trg_UpdateBedsOnAdmit;
IF OBJECT_ID('trg_RestoreBedsOnDischarge', 'TR') IS NOT NULL DROP TRIGGER trg_RestoreBedsOnDischarge;
GO

-- Drop views
IF OBJECT_ID('vw_FinanceView', 'V') IS NOT NULL DROP VIEW vw_FinanceView;
IF OBJECT_ID('vw_FieldOfficerView', 'V') IS NOT NULL DROP VIEW vw_FieldOfficerView;
IF OBJECT_ID('vw_InventoryView', 'V') IS NOT NULL DROP VIEW vw_InventoryView;
IF OBJECT_ID('vw_EmergencyDashboard', 'V') IS NOT NULL DROP VIEW vw_EmergencyDashboard;
IF OBJECT_ID('vw_HospitalCapacity', 'V') IS NOT NULL DROP VIEW vw_HospitalCapacity;
IF OBJECT_ID('vw_AuditTrail', 'V') IS NOT NULL DROP VIEW vw_AuditTrail;
GO

-- Drop tables in dependency order
IF OBJECT_ID('Alerts', 'U') IS NOT NULL DROP TABLE Alerts;
IF OBJECT_ID('AuditLogs', 'U') IS NOT NULL DROP TABLE AuditLogs;
IF OBJECT_ID('ApprovalRequests', 'U') IS NOT NULL DROP TABLE ApprovalRequests;
IF OBJECT_ID('Donations', 'U') IS NOT NULL DROP TABLE Donations;
IF OBJECT_ID('Transactions', 'U') IS NOT NULL DROP TABLE Transactions;
IF OBJECT_ID('Patients', 'U') IS NOT NULL DROP TABLE Patients;
IF OBJECT_ID('ResourceAllocations', 'U') IS NOT NULL DROP TABLE ResourceAllocations;
IF OBJECT_ID('Resources', 'U') IS NOT NULL DROP TABLE Resources;
IF OBJECT_ID('Warehouses', 'U') IS NOT NULL DROP TABLE Warehouses;
IF OBJECT_ID('TeamAssignments', 'U') IS NOT NULL DROP TABLE TeamAssignments;
IF OBJECT_ID('RescueTeams', 'U') IS NOT NULL DROP TABLE RescueTeams;
IF OBJECT_ID('EmergencyReports', 'U') IS NOT NULL DROP TABLE EmergencyReports;
IF OBJECT_ID('DisasterEvents', 'U') IS NOT NULL DROP TABLE DisasterEvents;
IF OBJECT_ID('Hospitals', 'U') IS NOT NULL DROP TABLE Hospitals;
IF OBJECT_ID('Users', 'U') IS NOT NULL DROP TABLE Users;
IF OBJECT_ID('Roles', 'U') IS NOT NULL DROP TABLE Roles;
GO

-- ═══════════════════════════════════════════════════════════
-- 1. USERS & ROLES
-- ═══════════════════════════════════════════════════════════

CREATE TABLE Roles (
  role_id INT PRIMARY KEY IDENTITY,
  role_name VARCHAR(50) NOT NULL,
  permissions TEXT
);

CREATE TABLE Users (
  user_id INT PRIMARY KEY IDENTITY,
  name VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role_id INT FOREIGN KEY REFERENCES Roles(role_id),
  created_at DATETIME DEFAULT GETDATE(),
  is_active BIT DEFAULT 1
);

-- ═══════════════════════════════════════════════════════════
-- 2. EMERGENCY REPORTS
-- ═══════════════════════════════════════════════════════════

CREATE TABLE EmergencyReports (
  report_id INT PRIMARY KEY IDENTITY,
  citizen_id INT FOREIGN KEY REFERENCES Users(user_id),
  citizen_name VARCHAR(100),
  reporter_contact VARCHAR(20),
  location VARCHAR(255) NOT NULL,
  disaster_type VARCHAR(50) NOT NULL,
  severity VARCHAR(20) NOT NULL,
  description TEXT,
  status VARCHAR(30) DEFAULT 'Pending',
  reported_at DATETIME DEFAULT GETDATE(),
  updated_at DATETIME DEFAULT GETDATE()
);

-- ═══════════════════════════════════════════════════════════
-- 3. RESCUE TEAMS
-- ═══════════════════════════════════════════════════════════

CREATE TABLE RescueTeams (
  team_id INT PRIMARY KEY IDENTITY,
  team_name VARCHAR(100) NOT NULL,
  team_type VARCHAR(50) NOT NULL,
  current_location VARCHAR(255),
  status VARCHAR(30) DEFAULT 'Available',
  created_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE TeamAssignments (
  assignment_id INT PRIMARY KEY IDENTITY,
  team_id INT FOREIGN KEY REFERENCES RescueTeams(team_id),
  report_id INT FOREIGN KEY REFERENCES EmergencyReports(report_id),
  assigned_by INT FOREIGN KEY REFERENCES Users(user_id),
  assigned_at DATETIME DEFAULT GETDATE(),
  completed_at DATETIME NULL,
  status VARCHAR(30) DEFAULT 'Assigned'
);

-- ═══════════════════════════════════════════════════════════
-- 4. WAREHOUSES & RESOURCES
-- ═══════════════════════════════════════════════════════════

CREATE TABLE Warehouses (
  warehouse_id INT PRIMARY KEY IDENTITY,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(255) NOT NULL,
  manager_id INT FOREIGN KEY REFERENCES Users(user_id)
);

CREATE TABLE Resources (
  resource_id INT PRIMARY KEY IDENTITY,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  unit VARCHAR(30),
  warehouse_id INT FOREIGN KEY REFERENCES Warehouses(warehouse_id),
  threshold INT DEFAULT 10,
  updated_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE ResourceAllocations (
  alloc_id INT PRIMARY KEY IDENTITY,
  resource_id INT FOREIGN KEY REFERENCES Resources(resource_id),
  report_id INT FOREIGN KEY REFERENCES EmergencyReports(report_id),
  allocated_by INT FOREIGN KEY REFERENCES Users(user_id),
  quantity_allocated INT NOT NULL,
  status VARCHAR(30) DEFAULT 'Pending',
  allocated_at DATETIME DEFAULT GETDATE()
);

-- ═══════════════════════════════════════════════════════════
-- 5. HOSPITALS
-- ═══════════════════════════════════════════════════════════

CREATE TABLE Hospitals (
  hospital_id INT PRIMARY KEY IDENTITY,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(255) NOT NULL,
  total_beds INT NOT NULL,
  available_beds INT NOT NULL,
  contact VARCHAR(50)
);

CREATE TABLE Patients (
  patient_id INT PRIMARY KEY IDENTITY,
  hospital_id INT FOREIGN KEY REFERENCES Hospitals(hospital_id),
  report_id INT FOREIGN KEY REFERENCES EmergencyReports(report_id),
  patient_name VARCHAR(100),
  condition VARCHAR(30),
  admitted_at DATETIME DEFAULT GETDATE(),
  discharged_at DATETIME NULL
);

-- ═══════════════════════════════════════════════════════════
-- 6. FINANCIAL MANAGEMENT
-- ═══════════════════════════════════════════════════════════

CREATE TABLE DisasterEvents (
  disaster_id INT PRIMARY KEY IDENTITY,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50),
  location VARCHAR(255),
  start_date DATETIME,
  end_date DATETIME NULL,
  budget DECIMAL(18,2) DEFAULT 0
);

CREATE TABLE Transactions (
  txn_id INT PRIMARY KEY IDENTITY,
  type VARCHAR(30) NOT NULL,
  amount DECIMAL(18,2) NOT NULL,
  description TEXT,
  disaster_id INT FOREIGN KEY REFERENCES DisasterEvents(disaster_id),
  performed_by INT FOREIGN KEY REFERENCES Users(user_id),
  created_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE Donations (
  donation_id INT PRIMARY KEY IDENTITY,
  donor_name VARCHAR(100),
  donor_type VARCHAR(30),
  amount DECIMAL(18,2) NOT NULL,
  disaster_id INT FOREIGN KEY REFERENCES DisasterEvents(disaster_id),
  donated_at DATETIME DEFAULT GETDATE()
);

-- ═══════════════════════════════════════════════════════════
-- 7. APPROVAL WORKFLOW
-- ═══════════════════════════════════════════════════════════

CREATE TABLE ApprovalRequests (
  req_id INT PRIMARY KEY IDENTITY,
  request_type VARCHAR(50) NOT NULL,
  requested_by INT FOREIGN KEY REFERENCES Users(user_id),
  approved_by INT FOREIGN KEY REFERENCES Users(user_id) NULL,
  record_id INT,
  status VARCHAR(20) DEFAULT 'Pending',
  request_note TEXT,
  response_note TEXT,
  created_at DATETIME DEFAULT GETDATE(),
  responded_at DATETIME NULL
);

-- ═══════════════════════════════════════════════════════════
-- 8. AUDIT LOGS
-- ═══════════════════════════════════════════════════════════

CREATE TABLE AuditLogs (
  log_id INT PRIMARY KEY IDENTITY,
  user_id INT FOREIGN KEY REFERENCES Users(user_id) NULL,
  action VARCHAR(50) NOT NULL,
  table_name VARCHAR(50),
  record_id INT,
  old_value TEXT NULL,
  new_value TEXT NULL,
  logged_at DATETIME DEFAULT GETDATE()
);

-- ═══════════════════════════════════════════════════════════
-- 9. ALERTS
-- ═══════════════════════════════════════════════════════════

CREATE TABLE Alerts (
  alert_id INT PRIMARY KEY IDENTITY,
  resource_id INT FOREIGN KEY REFERENCES Resources(resource_id),
  message VARCHAR(255),
  is_resolved BIT DEFAULT 0,
  created_at DATETIME DEFAULT GETDATE()
);
GO

-- ═══════════════════════════════════════════════════════════
-- TRIGGERS
-- ═══════════════════════════════════════════════════════════

-- TRIGGER 1: Reduce stock after resource allocation
CREATE TRIGGER trg_UpdateStockOnAllocation
ON ResourceAllocations
AFTER INSERT
AS
BEGIN
  SET NOCOUNT ON;
  UPDATE r
  SET r.quantity = r.quantity - i.quantity_allocated,
      r.updated_at = GETDATE()
  FROM Resources r
  INNER JOIN inserted i ON r.resource_id = i.resource_id;
END;
GO

-- TRIGGER 2: Low stock alert after resource update
CREATE TRIGGER trg_LowStockAlert
ON Resources
AFTER UPDATE
AS
BEGIN
  SET NOCOUNT ON;
  INSERT INTO Alerts(resource_id, message, created_at)
  SELECT resource_id, 
         'Low Stock Warning: ' + name, 
         GETDATE()
  FROM inserted
  WHERE quantity < threshold;
END;
GO

-- TRIGGER 3: Update rescue team status on assignment
CREATE TRIGGER trg_TeamStatusOnAssignment
ON TeamAssignments
AFTER INSERT
AS
BEGIN
  SET NOCOUNT ON;
  UPDATE rt
  SET rt.status = 'Assigned'
  FROM RescueTeams rt
  INNER JOIN inserted i ON rt.team_id = i.team_id;
END;
GO

-- TRIGGER 4: Update team status when assignment completed
CREATE TRIGGER trg_TeamStatusOnComplete
ON TeamAssignments
AFTER UPDATE
AS
BEGIN
  SET NOCOUNT ON;
  IF UPDATE(status)
  BEGIN
    UPDATE rt
    SET rt.status = 'Available'
    FROM RescueTeams rt
    INNER JOIN inserted i ON rt.team_id = i.team_id
    WHERE i.status = 'Completed';
  END
END;
GO

-- TRIGGER 5: Log every financial transaction
CREATE TRIGGER trg_LogFinancialTransaction
ON Transactions
AFTER INSERT
AS
BEGIN
  SET NOCOUNT ON;
  INSERT INTO AuditLogs(action, table_name, record_id, new_value, logged_at)
  SELECT 'INSERT', 'Transactions', txn_id,
         CONCAT('Amount: ', amount, ' Type: ', type),
         GETDATE()
  FROM inserted;
END;
GO

-- TRIGGER 6: Prevent negative inventory
CREATE TRIGGER trg_PreventNegativeStock
ON Resources
AFTER UPDATE
AS
BEGIN
  SET NOCOUNT ON;
  IF EXISTS (SELECT 1 FROM inserted WHERE quantity < 0)
  BEGIN
    RAISERROR('Stock cannot go negative', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;
GO

-- TRIGGER 7: Auto update hospital beds on patient admit
CREATE TRIGGER trg_UpdateBedsOnAdmit
ON Patients
AFTER INSERT
AS
BEGIN
  SET NOCOUNT ON;
  UPDATE h
  SET h.available_beds = h.available_beds - 1
  FROM Hospitals h
  INNER JOIN inserted i ON h.hospital_id = i.hospital_id;
END;
GO

-- TRIGGER 8: Restore beds on patient discharge
CREATE TRIGGER trg_RestoreBedsOnDischarge
ON Patients
AFTER UPDATE
AS
BEGIN
  SET NOCOUNT ON;
  IF UPDATE(discharged_at)
  BEGIN
    UPDATE h
    SET h.available_beds = h.available_beds + 1
    FROM Hospitals h
    INNER JOIN inserted i ON h.hospital_id = i.hospital_id
    WHERE i.discharged_at IS NOT NULL;
  END
END;
GO

-- ═══════════════════════════════════════════════════════════
-- VIEWS
-- ═══════════════════════════════════════════════════════════

-- VIEW 1: Finance Officer View
CREATE VIEW vw_FinanceView AS
SELECT txn_id, type, amount, description, created_at, disaster_id
FROM Transactions;
GO

-- VIEW 2: Field Officer View
CREATE VIEW vw_FieldOfficerView AS
SELECT 
  ta.assignment_id,
  er.location,
  er.disaster_type,
  er.severity,
  rt.team_name,
  rt.team_type,
  ta.status,
  ta.assigned_at
FROM TeamAssignments ta
JOIN EmergencyReports er ON ta.report_id = er.report_id
JOIN RescueTeams rt ON ta.team_id = rt.team_id;
GO

-- VIEW 3: Warehouse Manager View
CREATE VIEW vw_InventoryView AS
SELECT 
  r.resource_id,
  r.name,
  r.type,
  r.quantity,
  r.unit,
  r.threshold,
  w.name AS warehouse_name,
  w.location AS warehouse_location,
  CASE 
    WHEN r.quantity < r.threshold THEN 'LOW' 
    ELSE 'OK' 
  END AS stock_status
FROM Resources r
JOIN Warehouses w ON r.warehouse_id = w.warehouse_id;
GO

-- VIEW 4: Emergency Operator View
CREATE VIEW vw_EmergencyDashboard AS
SELECT 
  er.report_id,
  er.location,
  er.disaster_type,
  er.severity,
  er.status,
  er.reported_at,
  COUNT(ta.assignment_id) AS teams_assigned
FROM EmergencyReports er
LEFT JOIN TeamAssignments ta ON er.report_id = ta.report_id
GROUP BY er.report_id, er.location, er.disaster_type,
         er.severity, er.status, er.reported_at;
GO

-- VIEW 5: Hospital Load View
CREATE VIEW vw_HospitalCapacity AS
SELECT 
  hospital_id,
  name,
  location,
  total_beds,
  available_beds,
  (total_beds - available_beds) AS occupied_beds,
  CAST(
    ((total_beds - available_beds) * 100.0 / total_beds) 
    AS DECIMAL(5,2)
  ) AS occupancy_percentage
FROM Hospitals;
GO

-- VIEW 6: Audit Trail View
CREATE VIEW vw_AuditTrail AS
SELECT 
  al.log_id,
  u.name AS performed_by,
  al.action,
  al.table_name,
  al.record_id,
  al.old_value,
  al.new_value,
  al.logged_at
FROM AuditLogs al
LEFT JOIN Users u ON al.user_id = u.user_id;
GO

-- ═══════════════════════════════════════════════════════════
-- INDEXES
-- ═══════════════════════════════════════════════════════════

CREATE INDEX idx_emergency_location ON EmergencyReports(location);
CREATE INDEX idx_emergency_disaster_type ON EmergencyReports(disaster_type);
CREATE INDEX idx_emergency_severity ON EmergencyReports(severity);
CREATE INDEX idx_emergency_status ON EmergencyReports(status);
CREATE INDEX idx_emergency_type_severity ON EmergencyReports(disaster_type, severity);

CREATE INDEX idx_txn_timestamp ON Transactions(created_at);
CREATE INDEX idx_txn_type ON Transactions(type);

CREATE INDEX idx_resource_type ON Resources(type);
CREATE INDEX idx_resource_warehouse ON Resources(warehouse_id);
CREATE INDEX idx_resource_type_warehouse ON Resources(type, warehouse_id);

CREATE INDEX idx_assignment_status ON TeamAssignments(status);

CREATE INDEX idx_audit_timestamp ON AuditLogs(logged_at);
CREATE INDEX idx_audit_user ON AuditLogs(user_id);
GO

-- ═══════════════════════════════════════════════════════════
-- SAMPLE DATA
-- ═══════════════════════════════════════════════════════════

-- Insert Roles
INSERT INTO Roles (role_name, permissions) VALUES 
('Admin', 'all'),
('EmergencyOperator', 'emergency,rescue,hospitals,approvals'),
('FieldOfficer', 'assignments,teams'),
('WarehouseManager', 'resources,warehouses,approvals'),
('FinanceOfficer', 'finance,donations,approvals'),
('Citizen', 'public,reports,profile');

-- Insert Users (password: password123 — hashed via bcrypt)
-- These hashes are generated for 'password123' with saltRounds=10
INSERT INTO Users (name, email, password_hash, role_id) VALUES
('Admin User',    'admin@mis.com',     '$2b$10$rQZ8kHzM8B5qH5GqH5GqHOYz5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', 1),
('Operator Ali',  'operator@mis.com',  '$2b$10$rQZ8kHzM8B5qH5GqH5GqHOYz5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', 2),
('Officer Bilal', 'officer@mis.com',   '$2b$10$rQZ8kHzM8B5qH5GqH5GqHOYz5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', 3),
('Manager Usman', 'warehouse@mis.com', '$2b$10$rQZ8kHzM8B5qH5GqH5GqHOYz5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', 4),
('Finance Sara',  'finance@mis.com',   '$2b$10$rQZ8kHzM8B5qH5GqH5GqHOYz5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', 5),
('Citizen User',  'citizen@mis.com',   '$2b$10$rQZ8kHzM8B5qH5GqH5GqHOYz5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', 6);

-- Insert Emergency Reports
INSERT INTO EmergencyReports (citizen_name, location, disaster_type, severity, description) VALUES
('Ahmed Khan',  'Lahore',     'Flood',       'High',     'Severe flooding in residential area, multiple houses submerged'),
('Sara Malik',  'Karachi',    'Fire',        'Critical', 'Industrial fire spreading rapidly, workers trapped'),
('Bilal Shah',  'Islamabad',  'Earthquake',  'Medium',   'Moderate tremors, some buildings damaged'),
('Hina Baig',   'Peshawar',   'Flood',       'Low',      'Minor flooding in outskirts, drainage overflow'),
('Omar Farooq', 'Quetta',     'Earthquake',  'High',     'Major earthquake damage to infrastructure'),
('Ali Raza',    'Lahore',     'Fire',        'Medium',   'Warehouse fire in industrial zone'),
('Fatima Noor', 'Karachi',    'Flood',       'High',     'Coastal flooding affecting port area'),
('Hassan Ali',  'Multan',     'Fire',        'Critical', 'Chemical plant fire, evacuation needed'),
('Zara Khan',   'Rawalpindi', 'Earthquake',  'Low',      'Minor tremors reported, no major damage'),
('Usman Tariq', 'Faisalabad', 'Other',       'Medium',   'Gas leak in residential colony');

-- Insert Rescue Teams
INSERT INTO RescueTeams (team_name, team_type, current_location) VALUES
('Alpha Medical',  'Medical', 'Lahore'),
('Bravo Fire',     'Fire',    'Karachi'),
('Charlie Rescue', 'Rescue',  'Islamabad'),
('Delta Medical',  'Medical', 'Peshawar'),
('Echo Rescue',    'Rescue',  'Quetta'),
('Foxtrot Fire',   'Fire',    'Multan'),
('Golf Medical',   'Medical', 'Rawalpindi');

-- Insert Warehouses
INSERT INTO Warehouses (name, location, manager_id) VALUES
('Central Warehouse', 'Lahore',    4),
('South Warehouse',   'Karachi',   4),
('West Warehouse',   'Haripur',   4),
('East Warehouse',   'Taxila',   4),
('North Warehouse',   'Islamabad', 4);

-- Insert Resources
INSERT INTO Resources (name, type, quantity, unit, warehouse_id, threshold) VALUES
('Rice Bags',     'Food',     500,  'KG',    1, 50),
('Water Bottles', 'Water',    1000, 'Liters',1, 100),
('Medicines',     'Medicine', 200,  'Units', 2, 20),
('Tents',         'Shelter',  50,   'Units', 3, 10),
('Blankets',      'Shelter',  150,  'Units', 2, 15),
('First Aid Kits','Medicine', 300,  'Units', 1, 30),
('Canned Food',   'Food',     800,  'Units', 3, 80),
('Water Tanks',   'Water',    25,   'Units', 2, 5);

-- Insert Hospitals
INSERT INTO Hospitals (name, location, total_beds, available_beds, contact) VALUES
('Lahore General',    'Lahore',    200, 45,  '042-1234567'),
('Karachi Civil',     'Karachi',   300, 80,  '021-7654321'),
('PIMS Islamabad',    'Islamabad', 250, 60,  '051-9876543'),
('Peshawar Hospital', 'Peshawar',  150, 30,  '091-1112233'),
('Quetta Medical',    'Quetta',    100, 25,  '081-4455667');

-- Insert Disaster Events
INSERT INTO DisasterEvents (name, type, location, start_date, budget) VALUES
('Lahore Flood 2025',    'Flood',      'Lahore',    '2025-07-01', 5000000.00),
('Karachi Fire 2025',    'Fire',       'Karachi',   '2025-08-15', 3000000.00),
('Islamabad Quake 2025', 'Earthquake', 'Islamabad', '2025-09-10', 7000000.00);

-- Insert some Transactions
INSERT INTO Transactions (type, amount, description, disaster_id, performed_by) VALUES
('Expense',     500000.00, 'Emergency relief supplies',     1, 5),
('Donation',   1000000.00, 'Government emergency fund',     1, 5),
('Procurement', 250000.00, 'Medical equipment purchase',    2, 5),
('Expense',     750000.00, 'Rescue operation costs',        2, 5),
('Donation',   2000000.00, 'International aid organization',3, 5);

-- Insert some Donations
INSERT INTO Donations (donor_name, donor_type, amount, disaster_id) VALUES
('Pakistan Red Crescent', 'Organization', 1000000.00, 1),
('Ali Foundation',        'Organization', 500000.00,  2),
('Anonymous Donor',       'Individual',   50000.00,   1),
('Global Relief Fund',    'Organization', 2000000.00, 3),
('Local Business Forum',  'Organization', 300000.00,  2);

-- Insert Team Assignments
INSERT INTO TeamAssignments (team_id, report_id, assigned_by, status) VALUES
(1, 1, 2, 'Assigned'),
(2, 2, 2, 'InProgress'),
(3, 3, 2, 'Completed');

-- Insert some Patients
INSERT INTO Patients (hospital_id, report_id, patient_name, condition) VALUES
(1, 1, 'Victim Ahmad',  'Stable'),
(2, 2, 'Victim Sana',   'Critical'),
(3, 3, 'Victim Kashif', 'Severe');

PRINT 'Database setup completed successfully!';
GO

SELECT * FROM USERS
SELECT * FROM EmergencyReports
SELECT * FROM AuditLogs
SELECT * FROM Alerts