const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { env } = require('./config/env');
const { errorHandler } = require('./middleware/errorHandler');
const { defaultLimiter } = require('./middleware/rateLimiter');

const authRoutes = require('./modules/auth/auth.routes');
const oauthRoutes = require('./modules/oauth/oauth.routes');
const ingestionRoutes = require('./modules/ingestion/ingestion.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const contentRoutes = require('./modules/content/content.routes');
const analyticsRoutes = require('./modules/analytics/analytics.routes');
const metricsRoutes = require('./modules/metrics/metrics.routes');
const scoringRoutes = require('./modules/ml-scoring/scoring.routes');
const profileRoutes = require('./modules/profile/profile.routes');
const smeRoutes = require('./modules/sme/sme.routes');
const adminRoutes = require('./modules/admin/admin.routes');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(defaultLimiter);

app.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

const v1 = express.Router();
v1.use('/auth', authRoutes);
v1.use('/oauth', oauthRoutes);
v1.use('/ingest', ingestionRoutes);
v1.use('/dashboard', dashboardRoutes);
v1.use('/content', contentRoutes);
v1.use('/analytics', analyticsRoutes);
v1.use('/metrics', metricsRoutes);
v1.use('/score', scoringRoutes);
v1.use('/profile', profileRoutes);
v1.use('/sme', smeRoutes);
v1.use('/admin', adminRoutes);

app.use('/api/v1', v1);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'NOT_FOUND',
    message: 'Route not found',
    statusCode: 404,
  });
});

app.use(errorHandler);

module.exports = app;
