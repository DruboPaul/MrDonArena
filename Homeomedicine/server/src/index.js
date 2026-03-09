const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const medicineRoutes = require('./routes/medicines');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');
const dramPricingRoutes = require('./routes/dramPricing');
const appointmentRoutes = require('./routes/appointments');
const doctorsRoutes = require('./routes/doctors');
const { errorHandler } = require('./middleware/errorHandler');
const { activityLogger } = require('./middleware/activityLogger');
const { startTelegramBot } = require('./utils/telegramBot');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(cors({
  origin: [process.env.CLIENT_URL || 'http://localhost:3000', 'http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Activity logging
app.use(activityLogger);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/dram-pricing', dramPricingRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/doctors', doctorsRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  startTelegramBot();
});

module.exports = app;
