const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const ChargingSession = require('../models/ChargingSession');
const Trip = require('../models/Trip');

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/chargewise';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB.');

    console.log('Existing charging station records were preserved; no sample stations were inserted.');

    // Check or create demo user
    let demoUser = await User.findOne({ email: 'demo@chargewise.com' });
    if (!demoUser) {
      demoUser = await User.create({
        name: 'Aditi Sharma',
        email: 'demo@chargewise.com',
        password: 'password123',
      });
      console.log('Created demo user: demo@chargewise.com / password123');
    }

    // Check or create demo vehicle
    const existingVehicle = await Vehicle.findOne({ user: demoUser._id });
    if (!existingVehicle) {
      const v = await Vehicle.create({
        user: demoUser._id,
        nickname: 'my i5',
        modelId: 'bmw-i5',
        make: 'BMW',
        model: 'i5 eDrive40',
        batteryKWh: 81.5,
        rangeKm: 500,
        efficiency: 6.1,
        connector: 'CCS2',
        network: 'No preference',
        isDefault: true,
      });

      await Vehicle.create({
        user: demoUser._id,
        nickname: 'Daily Nexon',
        modelId: 'tata-nexon-max',
        make: 'Tata',
        model: 'Nexon EV Max',
        batteryKWh: 40.5,
        rangeKm: 320,
        efficiency: 7.9,
        connector: 'CCS2',
        network: 'Tata Power EZ Charge',
        isDefault: false,
      });

      console.log('Created sample vehicles for demo user');
    }

    // Seed sample charging sessions
    const sessionCount = await ChargingSession.countDocuments({ user: demoUser._id });
    if (sessionCount === 0) {
      await ChargingSession.insertMany([
        {
          user: demoUser._id,
          station: 'Neemrana Highway Plaza',
          vehicle: 'my i5',
          energyKWh: 34.2,
          costNum: 410,
          dateFormatted: '12 Aug 2026',
        },
        {
          user: demoUser._id,
          station: 'Lonavala Ring Road',
          vehicle: 'Daily Nexon',
          energyKWh: 28.0,
          costNum: 336,
          dateFormatted: '05 Aug 2026',
        },
        {
          user: demoUser._id,
          station: 'Mathura City Center',
          vehicle: 'my i5',
          energyKWh: 41.5,
          costNum: 498,
          dateFormatted: '29 Jul 2026',
        },
        {
          user: demoUser._id,
          station: 'Mandya Tech Park',
          vehicle: 'Daily Nexon',
          energyKWh: 22.7,
          costNum: 272,
          dateFormatted: '20 Jul 2026',
        },
      ]);
      console.log('Seeded sample charging history sessions');
    }

    // Seed sample trip
    const tripCount = await Trip.countDocuments({ user: demoUser._id });
    if (tripCount === 0) {
      await Trip.create({
        user: demoUser._id,
        vehicleName: 'my i5',
        origin: 'Delhi',
        destination: 'Jaipur',
        distanceKm: 280,
        startBattery: 100,
        arrivalBattery: 44,
        needsStop: false,
        totalEnergyKWh: 45.9,
        estimatedCost: 0,
        stops: [
          {
            city: 'Jaipur',
            km: 280,
            arrivePercent: 44,
            chargeToPercent: 90,
            chargingDurationMin: 0,
            estimatedCost: 0,
          },
        ],
      });
      console.log('Seeded sample trip record');
    }

    console.log('✅ Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
