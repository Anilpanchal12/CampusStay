const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '.env') });

const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const morgan = require('morgan');
const { success } = require('./utils/apiResponse');
const logger = require('./utils/logger');
const { sequelize } = require('./config/database');
const { requestLogger, rejectPrototypeKeys } = require('./middleware/requestMiddleware');
const { apiLimiter } = require('./middleware/rateLimitMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const wardenRoutes = require('./routes/wardenRoutes');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000').split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
const sessionStore = new SequelizeStore({ db: sequelize });

app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback_development_secret_hostelhub',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  }
}));
sessionStore.sync();
app.use(requestLogger);
app.use(rejectPrototypeKeys);

app.get('/api/health', (_req, res) => success(res, { message: 'Hostel API is healthy', data: { status: 'ok' } }));
app.use('/api', apiLimiter);
app.use('/api', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/warden', wardenRoutes);

const frontendDirectory = path.resolve(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendDirectory, { index: 'index.html', fallthrough: true }));
app.get(['/', '/index.html'], (_req, res, next) => {
  res.sendFile(path.join(frontendDirectory, 'index.html'), (error) => {
    if (error?.code === 'ENOENT') return next();
    return error ? next(error) : undefined;
  });
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
