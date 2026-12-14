const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  displayName: { type: String, required: true },
  lat: { type: Number, required: true, min: -90, max: 90 },
  lng: { type: Number, required: true, min: -180, max: 180 },
  type: { type: String, required: true },
}, { _id: false });

const locationCacheSchema = new mongoose.Schema({
  normalizedQuery: { type: String, required: true, unique: true },
  results: { type: [locationSchema], required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { timestamps: true });

module.exports = mongoose.model('LocationCache', locationCacheSchema);
