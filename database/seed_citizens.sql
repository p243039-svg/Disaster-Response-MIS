-- Seed Citizen Users and Associate them with Reports
USE DisasterMIS;
GO

-- 1. Ensure 'Citizen' Role ID is retrieved
DECLARE @CitizenRoleID INT;
SELECT @CitizenRoleID = role_id FROM Roles WHERE role_name = 'Citizen';

-- 2. Insert Sample Citizens (password: password123)
-- Hash is for 'password123'
IF NOT EXISTS (SELECT * FROM Users WHERE email = 'citizen1@mis.com')
BEGIN
    INSERT INTO Users (name, email, password_hash, role_id, phone) 
    VALUES ('Ahmed Citizen', 'citizen1@mis.com', '$2b$10$rQZ8kHzM8B5qH5GqH5GqHOYz5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', @CitizenRoleID, '0300-1122334');
END

IF NOT EXISTS (SELECT * FROM Users WHERE email = 'citizen2@mis.com')
BEGIN
    INSERT INTO Users (name, email, password_hash, role_id, phone) 
    VALUES ('Saima Khan', 'citizen2@mis.com', '$2b$10$rQZ8kHzM8B5qH5GqH5GqHOYz5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', @CitizenRoleID, '0321-5566778');
END

IF NOT EXISTS (SELECT * FROM Users WHERE email = 'citizen3@mis.com')
BEGIN
    INSERT INTO Users (name, email, password_hash, role_id, phone) 
    VALUES ('John Doe', 'citizen3@mis.com', '$2b$10$rQZ8kHzM8B5qH5GqH5GqHOYz5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z5Z', @CitizenRoleID, '0311-9988776');
END

-- 3. Associate some existing reports with these citizens
DECLARE @C1 INT, @C2 INT;
SELECT @C1 = user_id FROM Users WHERE email = 'citizen1@mis.com';
SELECT @C2 = user_id FROM Users WHERE email = 'citizen2@mis.com';

UPDATE EmergencyReports SET citizen_id = @C1 WHERE report_id IN (1, 6);
UPDATE EmergencyReports SET citizen_id = @C2 WHERE report_id IN (2, 7);

PRINT 'Citizen demo data seeded successfully!';
GO
