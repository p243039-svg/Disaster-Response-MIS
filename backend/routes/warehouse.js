const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const {
  getDashboard,
  getLowStock,
  getRequests,
  approveRequest,
  rejectRequest,
  getInventory,
  getWarehouses,
  addStock,
  updateThreshold,
  getTracking,
  recordReturn
} = require('../controllers/warehouseController');

router.use(auth, authorize('resources:read'));

router.get('/dashboard', getDashboard);
router.get('/low-stock', getLowStock);
router.get('/requests', getRequests);
router.put('/requests/:id/approve', approveRequest);
router.put('/requests/:id/reject', rejectRequest);
router.get('/inventory', getInventory);
router.get('/warehouses', getWarehouses);
router.post('/inventory/add-stock', addStock);
router.put('/inventory/:id/threshold', updateThreshold);
router.get('/tracking', getTracking);
router.post('/tracking/:id/return', recordReturn);

module.exports = router;
