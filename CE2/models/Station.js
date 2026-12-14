const mongoose = require('mongoose');

const stationSchema = new mongoose.Schema(
  {
    stationId: {
      type: String,
      unique: true,
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide station name'],
      trim: true,
    },
    network: {
      type: String,
      required: true,
      enum: ['Tata Power EZ Charge', 'Statiq', 'Zeon Charging', 'Ather Grid', 'ChargeZone', 'Other'],
    },
    connector: {
      type: String,
      required: true,
      enum: ['CCS2', 'Type 2 AC', 'CHAdeMO', 'GB/T'],
    },
    powerKW: {
      type: Number,
      required: true,
      min: 3,
      max: 350,
    },
    status: {
      type: String,
      enum: ['available', 'busy', 'offline', 'unknown'],
      default: 'unknown',
    },
    city: {
      type: String,
      default: 'National Highway Corridor',
    },
    address: {
      type: String,
      default: 'EV Charging Plaza',
    },
    latitude: {
      type: Number,
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      min: -180,
      max: 180,
    },
    tariffPerKWh: {
      type: Number,
    },
    isLiveVerified: {
      type: Boolean,
      default: false, // Legacy provenance flag; it is not evidence of current live availability.
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Station', stationSchema);
