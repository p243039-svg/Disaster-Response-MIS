// Role-Based Access Control Middleware
// Defines permissions per role and checks access

const rolePermissions = {
  Admin: ['all'],
  EmergencyOperator: [
    'emergency:read', 'emergency:create', 'emergency:update',
    'rescue:read', 'rescue:assign',
    'hospitals:read',
    'approvals:create', 'approvals:read', 'approvals:approve',
    'reports:read'
  ],
  FieldOfficer: [
    'assignments:read', 'assignments:update',
    'teams:read', 'teams:update',
    'emergency:read',
    'reports:read'
  ],
  WarehouseManager: [
    'resources:read', 'resources:create', 'resources:update',
    'warehouses:read', 'warehouses:create',
    'allocations:read', 'allocations:create',
    'approvals:read', 'approvals:approve',
    'emergency:read',
    'alerts:read',
    'reports:read'
  ],
  FinanceOfficer: [
    'finance:read', 'finance:create',
    'donations:read', 'donations:create',
    'approvals:read', 'approvals:approve',
    'emergency:read',
    'budget:read',
    'reports:read'
  ],
  Citizen: [
    'emergency:create', // Public reporting
    'my_reports:read'   // View own reports
  ]
};

const authorize = (...requiredPermissions) => {
  return (req, res, next) => {
    try {
      const userRole = req.user.role;

      if (!userRole) {
        return res.status(403).json({ message: 'Access denied. No role assigned.' });
      }

      // Normalize role names for lookup
      const normalizedRole = Object.keys(rolePermissions).find(
        key => key.toLowerCase() === userRole.replace(/\s+/g, '').toLowerCase()
      );

      const permissions = rolePermissions[normalizedRole];

      if (!permissions) {
        console.error(`[RBAC Error] Role not found: "${userRole}" (Normalized: "${normalizedRole}")`);
        return res.status(403).json({ message: `Access denied. Unknown role: ${userRole}` });
      }

      // Admin has full access
      if (permissions.includes('all')) {
        return next();
      }

      console.log(`[RBAC Debug] User: ${req.user.email}, Role: ${userRole}, Required: ${requiredPermissions}`);

      // Check if user has at least one of the required permissions
      const hasPermission = requiredPermissions.some(p => permissions.includes(p));

      if (!hasPermission) {
        return res.status(403).json({ 
          message: 'Access denied. Insufficient permissions.',
          required: requiredPermissions,
          userRole: userRole
        });
      }

      next();
    } catch (err) {
      return res.status(500).json({ message: 'Authorization error.' });
    }
  };
};

module.exports = { authorize, rolePermissions };
