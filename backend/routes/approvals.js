const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { 
    getAllApprovals, 
    getPendingApprovals, 
    getDeploymentRequests,
    getApprovalSummary,
    createApproval, 
    approveRequest, 
    rejectRequest 
} = require('../controllers/approvalController');

router.get('/summary', auth, authorize('approvals:read'), getApprovalSummary);
router.get('/pending', auth, authorize('approvals:read', 'approvals:approve'), getPendingApprovals);
router.get('/deployments', auth, authorize('approvals:approve'), getDeploymentRequests);
router.get('/history', auth, authorize('approvals:read'), getAllApprovals); // Using getAll as history for now
router.get('/', auth, authorize('approvals:read'), getAllApprovals);
router.post('/', auth, authorize('approvals:create'), createApproval);
router.put('/:id/approve', auth, authorize('approvals:approve'), approveRequest);
router.put('/:id/reject', auth, authorize('approvals:approve'), rejectRequest);

module.exports = router;
