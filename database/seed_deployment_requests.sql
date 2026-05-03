-- Seed Deployment Requests for testing the Operator Approval screen
USE DisasterMIS;
GO

-- Request 1: From Officer Bilal for Karachi Fire (RPT-00002)
INSERT INTO ApprovalRequests (request_type, requested_by, reference_id, request_note, created_at)
VALUES (
    'Deployment', 
    3, -- Officer Bilal
    2, -- Karachi Fire
    'Initial fire unit is overwhelmed. Requesting secondary rescue unit for perimeter control and evacuation support.',
    DATEADD(MINUTE, -45, GETDATE())
);

-- Request 2: From Officer Bilal for Lahore Flood (RPT-00001)
INSERT INTO ApprovalRequests (request_type, requested_by, reference_id, request_note, created_at)
VALUES (
    'Deployment', 
    3, -- Officer Bilal
    1, -- Lahore Flood
    'Rising water levels require additional medical boat for neighborhood evacuation.',
    DATEADD(MINUTE, -120, GETDATE())
);

-- Request 3: From Officer Bilal for Islamabad Quake (RPT-00003)
INSERT INTO ApprovalRequests (request_type, requested_by, reference_id, request_note, created_at)
VALUES (
    'Deployment', 
    3, -- Officer Bilal
    3, -- Islamabad Quake
    'Structural collapse detected at secondary site. Requesting specialized heavy rescue unit.',
    DATEADD(MINUTE, -10, GETDATE())
);

PRINT 'Deployment requests seeded successfully!';
GO
