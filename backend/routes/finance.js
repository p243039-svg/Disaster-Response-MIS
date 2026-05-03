const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { getTransactions, createTransaction, getDonations, createDonation, getSummary, getAuditTrail, getBudget, getDisasters, updateBudget } = require('../controllers/financeController');

router.get('/transactions', auth, authorize('finance:read'), getTransactions);
router.post('/transactions', auth, authorize('finance:create'), createTransaction);
router.get('/donations', auth, authorize('donations:read', 'finance:read'), getDonations);
router.post('/donations', auth, authorize('donations:create', 'finance:create'), createDonation);
router.get('/summary', auth, authorize('finance:read'), getSummary);
router.get('/audit-trail', auth, authorize('finance:read'), getAuditTrail);
router.get('/disasters', auth, authorize('finance:read', 'budget:read'), getDisasters);
router.get('/budget/:disaster_id', auth, authorize('budget:read', 'finance:read'), getBudget);
router.put('/budget/:disaster_id', auth, authorize('budget:update', 'finance:update', 'admin'), updateBudget);

module.exports = router;
