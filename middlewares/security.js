const helmet = require('helmet');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
module.exports = function configureSecurity(app) {
  const origins = new Set(['https://rawg-by-vincent.netlify.app', ...(process.env.CORS_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)]);
  if (process.env.NODE_ENV !== 'production') {
    for (const host of ['localhost','127.0.0.1']) for (const port of [3000,3001,3002,4173,5173]) origins.add(`http://${host}:${port}`);
  }
  app.disable('x-powered-by');
  if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors({ origin: (origin, cb) => cb(null, !origin || origins.has(origin)), allowedHeaders: ['Content-Type','Authorization'], maxAge: 600 }));
  const limiter = rateLimit({ windowMs: 900000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false, message: {message:'Too many authentication attempts'} });
  app.use('/user/login', limiter);
  app.use('/user/signup', limiter);
};
