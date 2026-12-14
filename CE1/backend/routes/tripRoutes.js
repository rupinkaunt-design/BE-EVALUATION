const express = require('express');
const router = express.Router();
const {
  simulateRoute,
  saveTrip,
  getUserTrips,
  deleteTrip,
  getCities,
} = require('../controllers/tripController');
const { protect } = require('../middleware/authMiddleware');

router.post('/simulate', (req,res,next) => req.body?.vehicleId ? protect(req,res,next) : next(), simulateRoute);
router.get('/cities', getCities);

router.use(protect);
router.route('/').get(getUserTrips).post(saveTrip);
router.route('/:id').delete(deleteTrip);

module.exports = router;
