const Station = require('../models/Station');

function withAvailability(station) {
  const record = station.toObject ? station.toObject() : { ...station };
  record.status = 'unknown';
  record.isLiveVerified = false;
  record.availabilityLabel = 'Live availability unavailable';
  return record;
}

/**
 * @desc    Get charging stations with optional filtering
 * @route   GET /api/stations
 * @access  Public
 */
const getStations = async (req, res, next) => {
  try {
    const { network, status, connector, search } = req.query;
    const query = {};

    if (network && network !== 'all') {
      query.network = network;
    }
    if (status && status !== 'all') {
      query.status = status;
      query.isLiveVerified = true;
    }
    if (connector && connector !== 'all') {
      query.connector = connector;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
      ];
    }

    const stations = await Station.find(query).sort({ powerKW: -1, name: 1 });
    const totalCount = await Station.countDocuments();
    res.status(200).json({
      success: true,
      count: stations.length,
      onlineCount: null,
      verifiedCount: 0,
      totalCount,
      data: stations.map(withAvailability),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single station
 * @route   GET /api/stations/:id
 * @access  Public
 */
const getStationById = async (req, res, next) => {
  try {
    const station = await Station.findById(req.params.id);
    if (!station) {
      return res.status(404).json({ success: false, message: 'Charging station not found' });
    }
    res.status(200).json({ success: true, data: withAvailability(station) });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update station status (telemetry tick or admin control)
 * @route   PATCH /api/stations/:id/status
 * @access  Public / Private
 */
const updateStationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['available', 'busy', 'offline'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const station = await Station.findByIdAndUpdate(
      req.params.id,
      { status, lastTelemetryTick: Date.now() },
      { new: true }
    );

    if (!station) {
      return res.status(404).json({ success: false, message: 'Charging station not found' });
    }

    res.status(200).json({ success: true, data: withAvailability(station) });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Return stored station statuses without simulating live telemetry
 * @route   POST /api/stations/telemetry-tick
 * @access  Public
 */
const telemetryTick = async (req, res, next) => {
  try {
    const stations = await Station.find().sort({ powerKW: -1 });
    res.status(200).json({
      success: true,
      message: 'Live charger availability is not configured; confirm with the operator.',
      onlineCount: null,
      verifiedCount: 0,
      totalCount: stations.length,
      data: stations.map(withAvailability),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStations,
  getStationById,
  updateStationStatus,
  telemetryTick,
};
