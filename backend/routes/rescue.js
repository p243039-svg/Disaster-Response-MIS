const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { getAllTeams, getAvailableTeams, createTeam, updateTeamStatus, assignTeam, getAssignments, completeAssignment } = require('../controllers/rescueController');

router.get('/available', auth, authorize('rescue:read', 'teams:read'), getAvailableTeams);
router.get('/assignments', auth, authorize('rescue:read', 'assignments:read'), getAssignments);
router.get('/', auth, authorize('rescue:read', 'teams:read'), getAllTeams);
router.post('/assign', auth, authorize('rescue:assign'), assignTeam);
router.post('/', auth, authorize('rescue:assign'), createTeam);
router.put('/assignments/:id/complete', auth, authorize('assignments:update', 'rescue:assign'), completeAssignment);
router.put('/:id/status', auth, authorize('teams:update', 'rescue:assign'), updateTeamStatus);

module.exports = router;
