const ChargingSession = require('../models/ChargingSession');

/**
 * @desc    Get user's charging history
 * @route   GET /api/sessions
 * @access  Private
 */
const getSessions = async (req, res, next) => {
  try {
    const sessions = await ChargingSession.find({ user: req.user._id }).sort({ createdAt: -1 });

    const totalEnergy = sessions.reduce((sum, s) => sum + (s.energyKWh || 0), 0);
    const totalCost = sessions.reduce((sum, s) => sum + (s.costNum || 0), 0);

    res.status(200).json({
      success: true,
      count: sessions.length,
      summary: {
        totalEnergyKWh: parseFloat(totalEnergy.toFixed(1)),
        totalCost: Math.round(totalCost),
      },
      data: sessions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log a new charging session
 * @route   POST /api/sessions
 * @access  Private
 */
const createSession = async (req, res, next) => {
  try {
    const { station, vehicle, energyKWh, costNum, dateFormatted } = req.body;

    if (!station || !vehicle || energyKWh === undefined || costNum === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide station, vehicle, energy added, and cost.',
      });
    }

    const session = await ChargingSession.create({
      user: req.user._id,
      station,
      vehicle,
      energyKWh: Number(energyKWh),
      costNum: Number(costNum),
      dateFormatted: dateFormatted || undefined,
    });

    res.status(201).json({
      success: true,
      message: 'Charging session logged successfully',
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a charging session
 * @route   DELETE /api/sessions/:id
 * @access  Private
 */
const deleteSession = async (req, res, next) => {
  try {
    const session = await ChargingSession.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    if (session.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this session' });
    }

    await session.deleteOne();
    res.status(200).json({ success: true, message: 'Charging session deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSessions,
  createSession,
  deleteSession,
};
