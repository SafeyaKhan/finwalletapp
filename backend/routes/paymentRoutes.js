import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import {
  addCard,
  getPaymentMethods,
  deletePaymentMethod,
  setDefaultPaymentMethod,
  processPayment,
  getTransactionHistory,
  handleStripeWebhook,
} from '../controllers/paymentController.js';

const router = express.Router();

// Webhook (no authentication required)
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  handleStripeWebhook,
);

// All other routes require authentication
router.use(authMiddleware);

// Payment Methods
router.post('/add-card', addCard);
router.get('/methods', getPaymentMethods);
router.delete('/methods/:paymentMethodId', deletePaymentMethod);
router.post('/methods/default', setDefaultPaymentMethod);

// Payments
router.post('/process', processPayment);
router.get('/history', getTransactionHistory);

export default router;
