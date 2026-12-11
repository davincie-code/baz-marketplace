import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import categoriesRouter from './modules/categories/categories.router';
import areasRouter from './modules/areas/areas.router';
import authRouter from './modules/auth/auth.router';
import listingsRouter from './modules/listings/listings.router';
import adminRouter from './modules/admin/admin.router';
import { errorHandler } from './middleware/errorHandler';

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
const corsOrigins = process.env.CORS_ORIGIN?.split(',') || [
  'http://localhost:3000',
  'http://localhost:3001',
];
app.use(cors({
  origin: corsOrigins,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health checks
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.get('/v1/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/v1/categories', categoriesRouter);
app.use('/v1/areas', areasRouter);
app.use('/v1/auth', authRouter);
app.use('/v1/listings', listingsRouter);
app.use('/v1/admin', adminRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 API server running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   Categories: http://localhost:${PORT}/v1/categories`);
  console.log(`   Areas: http://localhost:${PORT}/v1/areas`);
  console.log(`   Auth: http://localhost:${PORT}/v1/auth`);
  console.log(`   Listings: http://localhost:${PORT}/v1/listings`);
  console.log(`   Admin: http://localhost:${PORT}/v1/admin`);
});

export default app;