const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const errorHandler = require('./middleware/error.middleware');

const app = express();

// Security
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? 'https://yourdomain.com' : 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api', limiter);

// Middleware
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());
app.use('/public', express.static('public'));

// Routes
app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/users', require('./modules/users/user.routes'));
app.use('/api/exercises', require('./modules/exercises/exercise.routes'));
app.use('/api/plans', require('./modules/plans/plan.routes'));
app.use('/api/progress', require('./modules/progress/progress.routes'));
app.use('/api/diet', require('./modules/diet/diet.routes'));
app.use('/api/goals', require('./modules/goals/goal.routes'));
app.use('/api/goal-plans', require('./modules/plans/goalplan.routes'));

app.get('/api/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

// Error handler (must be last)
app.use(errorHandler);

module.exports = app;
