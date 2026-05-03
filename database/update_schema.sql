USE DisasterMIS;
GO

-- 1. Add Citizen-specific columns to EmergencyReports
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('EmergencyReports') AND name = 'reporter_contact')
BEGIN
    ALTER TABLE EmergencyReports ADD reporter_contact VARCHAR(20) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('EmergencyReports') AND name = 'citizen_id')
BEGIN
    ALTER TABLE EmergencyReports ADD citizen_id INT FOREIGN KEY REFERENCES Users(user_id) NULL;
END

-- 2. Add Phone column to Users for Citizens
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Users') AND name = 'phone')
BEGIN
    ALTER TABLE Users ADD phone VARCHAR(20) NULL;
END

-- 3. Ensure 'Citizen' role exists
IF NOT EXISTS (SELECT * FROM Roles WHERE role_name = 'Citizen')
BEGIN
    INSERT INTO Roles (role_name, permissions) VALUES ('Citizen', 'reports:read,reports:create');
END
GO

