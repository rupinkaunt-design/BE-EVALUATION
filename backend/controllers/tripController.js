const Trip = require('../models/Trip');
const Vehicle = require('../models/Vehicle');
const { planTripWithCoordinates } = require('../services/routeService');
const { resolveLocation } = require('../services/locationService');
const { ROUTES } = require('../utils/evMath');

/**
 * Normalizes input origin/destination into an object with { name, lat, lng }
 */
async function resolveLocationObject(locInput) {
  if (typeof locInput === 'object' && locInput !== null) {
    if (locInput.lat === undefined || locInput.lng === undefined) {
      const error = new Error('Choose a valid location suggestion or provide a place name.');
      error.statusCode = 400;
      throw error;
    }
    const lat = Number(locInput.lat);
    const lng = Number(locInput.lng);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 ||
        !Number.isFinite(lng) || lng < -180 || lng > 180) {
      const error = new Error('Selected location has invalid coordinates. Please choose a search result.');
      error.statusCode = 400;
      throw error;
    }
    return {
      name: String(locInput.name || locInput.displayName || '').trim() || 'Selected location',
      lat,
      lng,
    };
  }

  const nameStr = String(locInput || '').trim();
  const resolved = await resolveLocation(nameStr);
  if (resolved) {
    return {
      name: resolved.name,
      lat: resolved.lat,
      lng: resolved.lng,
    };
  }

  const error = new Error(`Location not found: ${nameStr}`); error.statusCode=400; throw error;
}

/**
 * @desc    Simulate trip itinerary and battery telemetry using real road routing
 * @route   POST /api/trips/simulate
 * @access  Public (or Private)
 */
const simulateRoute = async (req, res, next) => {
  try {
    const { origin, destination, startCharge, vehicleId, modelId } = req.body;

    if (!origin || !destination) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both origin and destination locations.',
      });
    }

    let vehicleSpec;
    if (vehicleId) {
      const v = await Vehicle.findOne({_id:vehicleId,user:req.user._id});
      if (!v) return res.status(404).json({success:false,message:'Vehicle not found'});
      const {make,model,batteryKWh,rangeKm,efficiency,connector,nickname}=v;
      vehicleSpec = {make,model,batteryKWh,rangeKm,efficiency,connector,nickname};
    } else {
      vehicleSpec = await require('../utils/catalog').resolveSpec(req.body);
      vehicleSpec.nickname = `${vehicleSpec.make} ${vehicleSpec.model}`;
    }

    const startBattery = startCharge === undefined ? 100 : Number(startCharge);
    if (!Number.isFinite(startBattery) || startBattery < 1 || startBattery > 100) {
      return res.status(400).json({
        success: false,
        message: 'Starting charge must be a number between 1 and 100.',
      });
    }

    // Resolve coordinates for real road routing
    const originLoc = await resolveLocationObject(origin);
    const destLoc = await resolveLocationObject(destination);

    // Call real road routing service
    const simulation = await planTripWithCoordinates(vehicleSpec, originLoc, destLoc, startBattery);

    res.status(200).json({
      success: true,
      data: {
        vehicle: vehicleSpec,
        origin: originLoc.name,
        destination: destLoc.name,
        startBattery,
        ...simulation,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Save a simulated trip into user history
 * @route   POST /api/trips
 * @access  Private
 */
const saveTrip = async (req, res, next) => {
  try {
    const {
      origin,
      destination,
      originCoords,
      destCoords,
      vehicleId,
      vehicleName,
      distanceKm,
      durationMinutes,
      durationFormatted,
      routingProvider,
      startBattery,
      arrivalBattery,
      needsStop,
      recommendedStop,
      stops,
      totalEnergyKWh,
      estimatedCost,
    } = req.body;

    const trip = await Trip.create({
      user: req.user._id,
      vehicle: vehicleId || null,
      vehicleName: vehicleName || 'My EV',
      origin: typeof origin === 'object' ? origin.name : origin,
      destination: typeof destination === 'object' ? destination.name : destination,
      originCoords: originCoords || (typeof origin === 'object' ? { lat: origin.lat, lng: origin.lng } : undefined),
      destCoords: destCoords || (typeof destination === 'object' ? { lat: destination.lat, lng: destination.lng } : undefined),
      distanceKm: Number(distanceKm),
      durationMinutes: Number(durationMinutes) || 0,
      durationFormatted: durationFormatted || '',
      routingProvider: routingProvider || 'OSRM',
      startBattery: Number(startBattery),
      arrivalBattery: Number(arrivalBattery),
      needsStop: Boolean(needsStop),
      recommendedStop: recommendedStop || null,
      stops: stops || [],
      totalEnergyKWh: Number(totalEnergyKWh) || 0,
      estimatedCost: Number(estimatedCost) || 0,
    });

    res.status(201).json({
      success: true,
      message: 'Trip saved to your itinerary history',
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's past simulated trips
 * @route   GET /api/trips
 * @access  Private
 */
const getUserTrips = async (req, res, next) => {
  try {
    const trips = await Trip.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(10);
    res.status(200).json({
      success: true,
      count: trips.length,
      data: trips,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a trip simulation record
 * @route   DELETE /api/trips/:id
 * @access  Private
 */
const deleteTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this trip' });
    }

    await trip.deleteOne();
    res.status(200).json({ success: true, message: 'Trip record deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all connected cities
 * @route   GET /api/trips/cities
 * @access  Public
 */
const getCities = (req, res) => {
  const citySet = new Set();
  ROUTES.forEach((r) => {
    citySet.add(r.from);
    citySet.add(r.to);
  });
  res.status(200).json({
    success: true,
    data: [...citySet].sort(),
  });
};

module.exports = {
  simulateRoute,
  saveTrip,
  getUserTrips,
  deleteTrip,
  getCities,
};
