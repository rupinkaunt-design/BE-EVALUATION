const express = require('express');
const router = express.Router();
const {
  getStations,
  getStationById,
  updateStationStatus,
  telemetryTick,
} = require('../controllers/stationController');

router.get('/', getStations);
router.post('/telemetry-tick', telemetryTick);
router.get('/:id', getStationById);
router.patch('/:id/status', updateStationStatus);

module.exports = router;
