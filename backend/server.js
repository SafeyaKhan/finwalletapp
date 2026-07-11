import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// 1. Recreate __dirname for ES Modules syntax
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 2. Explicitly load the .env file using an absolute system path
dotenv.config({ path: path.resolve(__dirname, './.env') });

// 3. Core startup verification log
console.log('--------------------------------------------------');
console.log('SERVER INITIALIZATION PROFILE:');
console.log(
  'Stripe Secret Key Status:',
  process.env.STRIPE_SECRET_KEY ? '✅ LOADED' : '❌ NOT FOUND (UNDEFINED)',
);
console.log(
  'Mongo URI Status:',
  process.env.MONGO_URI ? '✅ LOADED' : '❌ NOT FOUND (UNDEFINED)',
);
console.log('--------------------------------------------------');

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import paymentRouter from './routes/paymentRoutes.js';

const app = express();

// Security middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  }),
);

// Stripe webhook (CRITICAL: Must sit BEFORE express.json() middleware)
app.use('/api/payment/webhook', express.raw({ type: 'application/json' }));

// Parse JSON payload structures for all other standard application API routes
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/payment', paymentRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Database Connection Lifecycle management
mongoose
  .connect(process.env.MONGO_URI, {
    connectTimeoutMS: 10000,
    serverSelectionTimeoutMS: 10000,
  })
  .then(() => console.log('MongoDB connected successfully.'))
  .catch(err => {
    console.error('MongoDB connection error details:', err.message);
    process.exit(1);
  });

app.get('/', (req, res) => {
  res.send('FinWallet API running');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server actively running on port ${PORT}`);
});
