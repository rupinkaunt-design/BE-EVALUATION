const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const dotenv = require('dotenv');

// Load environment configuration
dotenv.config({ path: path.join(__dirname, '.env') });
require('./config/jwt');

const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const tripRoutes = require('./routes/tripRoutes');
const stationRoutes = require('./routes/stationRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const locationRoutes = require('./routes/locationRoutes');

// Initialize app
const app = express();
const configuredOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((url) => url.trim()).filter(Boolean)
  : ['*'];

// Connect to MongoDB


// Global Middleware
app.use(cors({
  origin: configuredOrigins.includes('*') ? '*' : configuredOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// API Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    project: 'ChargeWise API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: `${Math.round(process.uptime())} seconds`,
    database: 'MongoDB',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/stations', stationRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/v1/locations', locationRoutes);
app.use('/api/locations', locationRoutes);

// Optional: Serve frontend static files if accessed from root backend
const frontendPath = path.join(__dirname, '..');
// Serve only public CE1 assets, not the backend source directory.
for (const asset of ['style.css', 'script.js']) {
  app.get('/' + asset, (req, res) => res.sendFile(path.join(frontendPath, asset)));
}

// Fallback route for API 404s
app.all('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.originalUrl} not found on ChargeWise server`,
  });
});

app.get('*', (req, res, next) => { res.sendFile(path.join(frontendPath, 'index.html'), err => { if (err) next(err); }); });

// Centralized Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5001;
connectDB().then(() => require('./utils/catalog').seedCatalog()).then(() => app.listen(PORT, "0.0.0.0", () => {
  console.log(`⚡ ChargeWise Backend Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`📡 Health Check URL: http://localhost:${PORT}/api/health`);
})).catch(() => process.exit(1));

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection Error: ${err.message}`);
});

module.exports = app;
