const mongoose = require('mongoose');

const chargingSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    station: {
      type: String,
      required: [true, 'Please provide charging station name'],
    },
    vehicle: {
      type: String,
      required: [true, 'Please provide vehicle name'],
    },
    energyKWh: {
      type: Number,
      required: true,
      min: 0.1,
    },
    energy: {
      type: String, // formatted e.g. "34.2 kWh"
    },
    costNum: {
      type: Number,
      required: true,
      min: 0,
    },
    cost: {
      type: String, // formatted e.g. "₹410"
    },
    dateFormatted: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Populate formatted fields before saving
chargingSessionSchema.pre('save', function () {
  if (this.energyKWh && !this.energy) {
    this.energy = `${this.energyKWh.toFixed(1)} kWh`;
  }
  if (this.costNum !== undefined && !this.cost) {
    this.cost = `₹${Math.round(this.costNum)}`;
  }
  if (!this.dateFormatted) {
    const opts = { day: '2-digit', month: 'short', year: 'numeric' };
    this.dateFormatted = new Date().toLocaleDateString('en-GB', opts);
  }
});

module.exports = mongoose.model('ChargingSession', chargingSessionSchema);
