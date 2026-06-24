const express = require('express');
const router = express.Router();
const { processGraphController } = require('../controllers/graphController');

// Route for graph processing
router.post('/', processGraphController);

module.exports = router;
