-- Fix passwords by using the correct bcrypt hash for 'password123'
USE DisasterMIS;
GO

-- Valid bcrypt hash for 'password123'
UPDATE Users 
SET password_hash = '$2b$10$0rqZEaE/sZ.2fXAN5eYNgOCZ022DYklb4qZkOHnqNnETTL9qV4baK';

PRINT 'All user passwords updated to: password123';
GO
