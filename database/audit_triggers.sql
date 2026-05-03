USE DisasterMIS;
GO

-- ═══════════════════════════════════════════════════════════
-- UNIVERSAL AUDIT LOGGING TRIGGERS
-- ═══════════════════════════════════════════════════════════

-- 1. EmergencyReports Audit
CREATE OR ALTER TRIGGER trg_AuditEmergencyReports
ON EmergencyReports
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT * FROM inserted) AND EXISTS (SELECT * FROM deleted) -- UPDATE
        INSERT INTO AuditLogs (action, table_name, record_id, new_value, logged_at)
        SELECT 'UPDATE', 'EmergencyReports', i.report_id, 
               CONCAT('Status changed to: ', i.status), GETDATE()
        FROM inserted i;
    ELSE IF EXISTS (SELECT * FROM inserted) -- INSERT
        INSERT INTO AuditLogs (action, table_name, record_id, new_value, logged_at)
        SELECT 'INSERT', 'EmergencyReports', i.report_id, 
               CONCAT('New report at: ', i.location), GETDATE()
        FROM inserted i;
    ELSE -- DELETE
        INSERT INTO AuditLogs (action, table_name, record_id, old_value, logged_at)
        SELECT 'DELETE', 'EmergencyReports', d.report_id, 
               CONCAT('Deleted report from: ', d.location), GETDATE()
        FROM deleted d;
END;
GO

-- 2. Resource Inventory Audit
CREATE OR ALTER TRIGGER trg_AuditResources
ON Resources
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO AuditLogs (action, table_name, record_id, old_value, new_value, logged_at)
    SELECT 'UPDATE_STOCK', 'Resources', i.resource_id, 
           CONCAT('Old Qty: ', d.quantity), CONCAT('New Qty: ', i.quantity), GETDATE()
    FROM inserted i
    JOIN deleted d ON i.resource_id = d.resource_id
    WHERE i.quantity <> d.quantity;
END;
GO

-- 3. Team Status Audit
CREATE OR ALTER TRIGGER trg_AuditRescueTeams
ON RescueTeams
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF UPDATE(status)
    INSERT INTO AuditLogs (action, table_name, record_id, new_value, logged_at)
    SELECT 'UPDATE_STATUS', 'RescueTeams', i.team_id, 
           CONCAT('Status: ', i.status), GETDATE()
    FROM inserted i;
END;
GO

-- 4. Hospital Beds Audit
CREATE OR ALTER TRIGGER trg_AuditHospitals
ON Hospitals
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF UPDATE(available_beds)
    INSERT INTO AuditLogs (action, table_name, record_id, new_value, logged_at)
    SELECT 'UPDATE_BEDS', 'Hospitals', i.hospital_id, 
           CONCAT('Beds available: ', i.available_beds), GETDATE()
    FROM inserted i;
END;
GO

PRINT 'Universal Audit Triggers deployed successfully.';
