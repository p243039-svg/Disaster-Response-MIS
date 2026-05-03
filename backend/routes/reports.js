const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { 
  incidentsByLocation, incidentsByType, incidentsBySeverity, 
  resourceUtilization, responseTimes, financialSummary, 
  approvalStats, getSummary 
} = require('../controllers/reportController');

router.get('/summary', auth, authorize('reports:read'), getSummary);
router.get('/incidents-by-location', auth, authorize('reports:read'), incidentsByLocation);
router.get('/incidents-by-type', auth, authorize('reports:read'), incidentsByType);
router.get('/incidents-by-severity', auth, authorize('reports:read'), incidentsBySeverity);
router.get('/resource-utilization', auth, authorize('reports:read', 'resources:read'), resourceUtilization);
router.get('/response-times', auth, authorize('reports:read'), responseTimes);
router.get('/financial-summary', auth, authorize('reports:read', 'finance:read'), financialSummary);
router.get('/approval-stats', auth, authorize('reports:read', 'approvals:read'), approvalStats);

module.exports = router;
