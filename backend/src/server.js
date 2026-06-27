require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

// Connect Database
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

const app = express();

// Security Middleware
app.use(helmet());
app.use(cors());

// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   limit: 100, // Limit each IP to 100 requests per windowMs
//   standardHeaders: 'draft-7',
//   legacyHeaders: false,
// });
// app.use('/api', limiter);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Prevent HTTP Parameter Pollution
// app.use(hpp());

// Compression
app.use(compression());

// Define Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/boards', require('./routes/board.routes'));
app.use('/api/tasks', require('./routes/task.routes'));
app.use('/api/ai', require('./routes/ai.routes'));
app.use('/api/activity', require('./routes/activityLog.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));

// Base route
app.get('/', (req, res) => {
  res.send('TaskFlow API is running');
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Server Error'
  });
});

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
}

module.exports = app; // For testing
