// APP: builds the Express app by wiring middleware and routes together. It does not start listening.
import express from 'express';
import { config } from './config/env.js';
import { cors } from './middleware/cors.js';
import { errorHandler, notFound } from './middleware/errors.js';
import healthRoutes from './routes/health.routes.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', true); // behind a proxy/CDN: use the real visitor IP

  app.use(express.json({ limit: '2kb' })); // lets routes read JSON request bodies

  app.use('/api', cors, healthRoutes);     // JSON API for the frontend (CORS enabled)

  app.use(notFound);     // unknown URL  -> 404 JSON
  app.use(errorHandler); // any error    -> JSON response
  return app;
}
