const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { getAllResources, getLowStock, createResource, updateResource, allocateResource, getAllocations, getWarehouses, createWarehouse, getWarehouseInventory, getAlerts, getSummary } = require('../controllers/resourceController');

// Resource routes
router.get('/summary', auth, authorize('resources:read'), getSummary);
router.get('/low-stock', auth, authorize('resources:read', 'alerts:read'), getLowStock);
router.get('/allocations', auth, authorize('allocations:read', 'resources:read'), getAllocations);
router.get('/alerts', auth, authorize('alerts:read', 'resources:read'), getAlerts);
router.get('/', auth, authorize('resources:read'), getAllResources);
router.post('/allocate', auth, authorize('allocations:create', 'resources:update'), allocateResource);
router.post('/', auth, authorize('resources:create'), createResource);
router.put('/:id', auth, authorize('resources:update'), updateResource);

module.exports = router;
