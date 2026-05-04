const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { getAllReports, createReport, getReportById, updateReportStatus, getStats, getMyReports } = require('../controllers/emergencyController');

// Custom optional auth to track citizen_id if logged in
const authOptional = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return next();
    return auth(req, res, next);
};

router.get('/my', auth, getMyReports);
router.get('/stats', auth, authorize('emergency:read', 'reports:read'), getStats);
router.get('/', auth, authorize('emergency:read'), getAllReports);
router.post('/', authOptional, createReport); // Anyone can report
router.get('/:id', auth, authorize('emergency:read'), getReportById);
router.put('/:id/status', auth, authorize('emergency:update'), updateReportStatus);

module.exports = router;
