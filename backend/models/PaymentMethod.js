import mongoose from 'mongoose';

const paymentMethodSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  stripePaymentMethodId: {
    type: String,
    required: true,
    unique: true,
    select: false, // Don't return by default
  },
  // Store ONLY masked/safe data
  last4Digits: String,
  cardBrand: String, // Visa, Mastercard, etc.
  expiryMonth: Number,
  expiryYear: Number,
  cardholderName: String,

  // Bank account alternative
  bankAccountToken: {
    type: String,
    select: false,
  },
  bankName: String,
  accountType: String, // Checking, Savings
  last4BankDigits: String,

  // Payment method type
  type: {
    type: String,
    enum: ['card', 'bank_account'],
    default: 'card',
  },

  isDefault: { type: Boolean, default: false },
  isVerified: { type: Boolean, default: false },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Ensure only one default payment method per user
paymentMethodSchema.pre('save', async function (next) {
  if (this.isDefault) {
    await this.constructor.updateMany(
      { userId: this.userId, _id: { $ne: this._id } },
      { isDefault: false },
    );
  }
  next();
});

export default mongoose.model('PaymentMethod', paymentMethodSchema);
