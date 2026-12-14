const express = require('express');
const router = express.Router();
const { search } = require('../controllers/locationController');

// Search endpoint: /api/v1/locations/search?q=Bengaluru
router.get('/search', search);

module.exports = router;
