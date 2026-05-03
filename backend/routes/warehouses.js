const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { getWarehouses, createWarehouse, getWarehouseInventory } = require('../controllers/resourceController');

router.get('/', auth, authorize('warehouses:read', 'resources:read'), getWarehouses);
router.post('/', auth, authorize('warehouses:create'), createWarehouse);
router.get('/:id/inventory', auth, authorize('warehouses:read', 'resources:read'), getWarehouseInventory);

module.exports = router;
