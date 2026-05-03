const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const {
  getDashboard,
  getAssignments,
  updateAssignmentStatus,
  getAssignmentDetails,
  getTeamInfo,
  updateTeamLocation,
  createResourceRequest,
  getResourceRequests,
  addActivityLog,
  getActivityLogs
} = require('../controllers/fieldOfficerController');

router.use(auth, authorize('assignments:read'));

router.get('/dashboard', getDashboard);
router.get('/assignments', getAssignments);
router.put('/assignments/:id/status', updateAssignmentStatus);
router.get('/assignments/:id', getAssignmentDetails);
router.get('/team', getTeamInfo);
router.put('/team/:id/location', updateTeamLocation);
router.post('/requests', createResourceRequest);
router.get('/requests', getResourceRequests);
router.post('/logs', addActivityLog);
router.get('/logs', getActivityLogs);

module.exports = router;
