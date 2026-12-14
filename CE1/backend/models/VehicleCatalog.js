const mongoose = require('mongoose');

const vehicleCatalogSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    make: {
      type: String,
      required: true,
      trim: true,
    },
    model: {
      type: String,
      required: true,
      trim: true,
    },
    batteryKWh: {
      type: Number,
      required: true,
      min: 5,
    },
    rangeKm: {
      type: Number,
      required: true,
      min: 30,
    },
    efficiency: {
      type: Number,
      required: true,
      min: 0.1,
    },
    connector: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    id: false,
  }
);

module.exports = mongoose.model(
  'VehicleCatalog',
  vehicleCatalogSchema
);
