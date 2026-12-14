const VehicleCatalog = require('../models/VehicleCatalog');
const Vehicle = require('../models/Vehicle');
const { resolveSpec } = require('../utils/catalog');

/**
 * @desc    Get all vehicles for current user
 * @route   GET /api/vehicles
 * @access  Private
 */
const getVehicles = async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
    res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get vehicle models catalog
 * @route   GET /api/vehicles/catalog
 * @access  Public
 */
const getCatalog = async (req, res, next) => {
  try {
    const vehicles = await VehicleCatalog.find()
      .sort({ make: 1, model: 1 })
      .lean();

    res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new vehicle
 * @route   POST /api/vehicles
 * @access  Private
 */
const createVehicle = async (req, res, next) => {
  try {
    const { nickname, modelId, network, isDefault: requestedDefault } = req.body;

    const catalogEntry = await resolveSpec(req.body);

    // If first vehicle for user, make it default
    const count = await Vehicle.countDocuments({ user: req.user._id });
    const isDefault = count === 0 || requestedDefault === true;

    const vehicle = new Vehicle({
      user: req.user._id,
      nickname: nickname || `${catalogEntry.make} ${catalogEntry.model}`,
      modelId: modelId || 'custom',
      make: catalogEntry.make,
      model: catalogEntry.model,
      batteryKWh: catalogEntry.batteryKWh,
      rangeKm: catalogEntry.rangeKm,
      efficiency: catalogEntry.efficiency,
      connector: catalogEntry.connector,
      network: network || 'No preference',
      isDefault,
    });

    await vehicle.validate();
    if (isDefault) {
      await Vehicle.updateMany({ user: req.user._id }, { $set: { isDefault: false } });
    }
    await vehicle.save();

    res.status(201).json({
      success: true,
      message: 'Vehicle added to garage',
      data: vehicle,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update vehicle
 * @route   PUT /api/vehicles/:id
 * @access  Private
 */
const updateVehicle = async (req, res, next) => {
  try {
    let vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    // Verify ownership
    if (vehicle.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this vehicle' });
    }

    const { nickname, modelId, network, isDefault } = req.body;

    if (modelId && (modelId !== vehicle.modelId || modelId === 'custom')) {
      Object.assign(vehicle, await resolveSpec(req.body), {modelId});
    }

    if (nickname) vehicle.nickname = nickname;
    if (network) vehicle.network = network;
    if (isDefault === true) {
      await Vehicle.updateMany(
        { user: req.user._id, _id: { $ne: vehicle._id } },
        { $set: { isDefault: false } },
      );
      vehicle.isDefault = true;
    }

    const updated = await vehicle.save();

    res.status(200).json({
      success: true,
      message: 'Vehicle updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete vehicle
 * @route   DELETE /api/vehicles/:id
 * @access  Private
 */
const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    if (vehicle.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this vehicle' });
    }

    const wasDefault = vehicle.isDefault;
    await vehicle.deleteOne();
    if (wasDefault) {
      const replacement = await Vehicle.findOne({ user: req.user._id })
        .sort({ createdAt: 1 });
      if (replacement) {
        replacement.isDefault = true;
        await replacement.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Vehicle removed from garage',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVehicles,
  getCatalog,
  createVehicle,
  updateVehicle,
  deleteVehicle,
};
