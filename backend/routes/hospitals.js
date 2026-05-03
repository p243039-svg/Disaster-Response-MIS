const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { getAllHospitals, getCapacity, updateBeds, admitPatient, dischargePatient, getPatients } = require('../controllers/hospitalController');

router.get('/capacity', auth, authorize('hospitals:read'), getCapacity);
router.get('/patients', auth, authorize('hospitals:read'), getPatients);
router.get('/', auth, authorize('hospitals:read'), getAllHospitals);
router.put('/patients/:id/discharge', auth, authorize('hospitals:read'), dischargePatient);
router.put('/:id/beds', auth, authorize('hospitals:read'), updateBeds);
router.post('/admit', auth, authorize('hospitals:read'), admitPatient);

module.exports = router;
