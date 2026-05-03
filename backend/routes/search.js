const express = require('express');
const router = express.Router();
const { globalSearch } = require('../controllers/searchController');
const auth = require('../middleware/auth');

// Check if authMiddleware exists
router.get('/', auth, globalSearch);

module.exports = router;
