const Vehicle = require('../models/Vehicle');
const Trip = require('../models/Trip');
const ChargingSession = require('../models/ChargingSession');

/**
 * @desc    Get aggregated dashboard metrics for current user
 * @route   GET /api/dashboard
 * @access  Private
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Run parallel queries for optimal performance
    const [vehicles, trips, sessions] = await Promise.all([
      Vehicle.find({ user: userId }),
      Trip.find({ user: userId }).sort({ createdAt: -1 }).limit(10),
      ChargingSession.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
    ]);

    const vehicleCount = vehicles.length;
    const tripCount = trips.length;

    const onlineChargers = null;

    // Average efficiency
    let avgEfficiency = '—';
    if (vehicles.length > 0) {
      const sumEff = vehicles.reduce((sum, v) => sum + (v.efficiency || 0), 0);
      avgEfficiency = `${(sumEff / vehicles.length).toFixed(1)} km/kWh`;
    }

    // Total charging costs & energy
    const totalCost = sessions.reduce((sum, s) => sum + (s.costNum || 0), 0);
    const totalEnergy = sessions.reduce((sum, s) => sum + (s.energyKWh || 0), 0);

    // Recent trip arrival bars
    const recentArrivalBars = trips.slice(0, 6).reverse().map((t) => ({
      tripId: t._id,
      label: `${t.origin} → ${t.destination}`,
      arrivalPercent: t.arrivalBattery,
      date: t.createdAt,
    }));

    res.status(200).json({
      success: true,
      data: {
        vehicles: vehicleCount,
        trips: tripCount,
        onlineChargers: 'Unavailable',
        onlineChargersNum: onlineChargers,
        totalChargersNum: 0,
        liveAvailabilityAvailable: false,
        avgEfficiency,
        totalCostFormatted: `₹${Math.round(totalCost)}`,
        totalEnergyFormatted: `${totalEnergy.toFixed(1)} kWh`,
        recentTrips: recentArrivalBars,
        recentSessions: sessions,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
};
