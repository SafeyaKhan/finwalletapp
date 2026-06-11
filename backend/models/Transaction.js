import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  fromUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  toUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0.01,
  },
  currency: {
    type: String,
    default: 'USD',
  },
  description: String,

  // Payment method used
  paymentMethodId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PaymentMethod',
  },

  // Stripe reference
  stripePaymentIntentId: {
    type: String,
    select: false,
  },

  // Transaction status
  status: {
    type: String,
    enum: ['pending', 'succeeded', 'failed', 'canceled'],
    default: 'pending',
  },

  // Error information (if any)
  failureReason: String,
  failureCode: String,

  // Metadata for tracking
  metadata: {
    type: Map,
    of: String,
  },

  // Timestamps
  createdAt: { type: Date, default: Date.now, index: true },
  completedAt: Date,
});

// Index for querying user transactions
transactionSchema.index({ fromUser: 1, createdAt: -1 });
transactionSchema.index({ toUser: 1, createdAt: -1 });
transactionSchema.index({ stripePaymentIntentId: 1 }, { sparse: true });

export default mongoose.model('Transaction', transactionSchema);
