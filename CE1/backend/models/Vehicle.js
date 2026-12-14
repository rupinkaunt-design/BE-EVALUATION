const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    nickname: {
      type: String,
      required: [true, 'Please provide a vehicle nickname'],
      trim: true,
    },
    modelId: {
      type: String,
      required: [true, 'Please specify a vehicle model ID'],
    },
    make: {
      type: String,
      required: true,
    },
    model: {
      type: String,
      required: true,
    },
    batteryKWh: {
      type: Number,
      required: true,
      min: [5, 'Battery capacity must be at least 5 kWh'],
    },
    rangeKm: {
      type: Number,
      required: true,
      min: [30, 'Range must be at least 30 km'],
    },
    efficiency: {
      type: Number,
      required: true, // km per kWh
    },
    connector: {
      type: String,
      required: true,
      default: 'CCS2',
    },
    network: {
      type: String,
      default: 'No preference',
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
