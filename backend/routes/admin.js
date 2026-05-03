const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { 
    getAllUsers, 
    updateUserStatus, 
    deleteUser,
    getRoles, 
    updateRolePermissions,
    getAuditLogs,
    getDashboardStats
} = require('../controllers/adminController');

// All routes here require Admin role
router.use(auth, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/roles', getRoles);
router.put('/roles/:id/permissions', updateRolePermissions);
router.get('/audit', getAuditLogs);

module.exports = router;
