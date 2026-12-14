const express = require('express');
const router = express.Router();
const {
  getVehicles,
  getCatalog,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} = require('../controllers/vehicleController');
const { protect } = require('../middleware/authMiddleware');

router.get('/catalog', getCatalog);

router.use(protect); // Protect all vehicle garage endpoints below
router.route('/').get(getVehicles).post(createVehicle);
router.route('/:id').put(updateVehicle).delete(deleteVehicle);

module.exports = router;
