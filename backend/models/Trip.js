const mongoose = require('mongoose');

const tripStopSchema = new mongoose.Schema({
  city: { type: String, required: true },
  km: { type: Number, required: true },
  arrivePercent: { type: Number, required: true },
  chargeToPercent: { type: Number, default: 90 },
  chargingDurationMin: { type: Number, default: 35 },
  estimatedCost: { type: Number, default: 0 },
});

const tripSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
    },
    vehicleName: {
      type: String,
      required: true,
    },
    origin: {
      type: String,
      required: true,
    },
    destination: {
      type: String,
      required: true,
    },
    originCoords: {
      lat: Number,
      lng: Number,
    },
    destCoords: {
      lat: Number,
      lng: Number,
    },
    distanceKm: {
      type: Number,
      required: true,
    },
    durationMinutes: {
      type: Number,
      default: 0,
    },
    durationFormatted: {
      type: String,
      default: '',
    },
    routingProvider: {
      type: String,
      default: 'OSRM',
    },
    startBattery: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
    arrivalBattery: {
      type: Number,
      required: true,
    },
    needsStop: {
      type: Boolean,
      default: false,
    },
    recommendedStop: {
      name: String,
      city: String,
      km: Number,
      chargeTo: Number,
      durationMin: Number,
      cost: Number,
    },
    stops: [tripStopSchema],
    totalEnergyKWh: {
      type: Number,
      default: 0,
    },
    estimatedCost: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Trip', tripSchema);
