import Stripe from 'stripe';
import PaymentMethod from '../models/PaymentMethod.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Add a new card
export const addCard = async (req, res) => {
  try {
    const { paymentMethodId, isDefault } = req.body;
    const userId = req.user.id;

    if (!paymentMethodId) {
      return res.status(400).json({ message: 'Payment method ID required' });
    }

    // Verify the payment method exists on Stripe
    let paymentMethod;
    try {
      paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);
    } catch (error) {
      return res.status(400).json({ message: 'Invalid payment method' });
    }

    // Check if card already exists
    const existingCard = await PaymentMethod.findOne({
      stripePaymentMethodId: paymentMethodId,
      userId,
    });

    if (existingCard) {
      return res.status(400).json({ message: 'Card already added' });
    }

    // If default, unset other defaults
    if (isDefault) {
      await PaymentMethod.updateMany(
        { userId, isDefault: true },
        { isDefault: false },
      );
    }

    // Store ONLY the token and masked data
    const newPaymentMethod = await PaymentMethod.create({
      userId,
      stripePaymentMethodId: paymentMethodId,
      last4Digits: paymentMethod.card?.last4,
      cardBrand: paymentMethod.card?.brand?.toUpperCase(),
      expiryMonth: paymentMethod.card?.exp_month,
      expiryYear: paymentMethod.card?.exp_year,
      cardholderName: paymentMethod.billing_details?.name || 'Card',
      type: 'card',
      isDefault,
      isVerified: true,
    });

    res.json({
      success: true,
      message: 'Card added successfully',
      paymentMethod: {
        id: newPaymentMethod._id,
        last4: newPaymentMethod.last4Digits,
        brand: newPaymentMethod.cardBrand,
        expiry: `${newPaymentMethod.expiryMonth}/${newPaymentMethod.expiryYear}`,
        cardHolder: newPaymentMethod.cardholderName,
        isDefault: newPaymentMethod.isDefault,
      },
    });
  } catch (error) {
    console.error('Error adding card:', error);
    res.status(500).json({ message: 'Error adding card' });
  }
};

// Get all payment methods for user
export const getPaymentMethods = async (req, res) => {
  try {
    const userId = req.user.id;

    const paymentMethods = await PaymentMethod.find({ userId })
      .select('-stripePaymentMethodId -bankAccountToken')
      .sort({ isDefault: -1, createdAt: -1 });

    res.json({
      paymentMethods: paymentMethods.map(pm => ({
        id: pm._id,
        type: pm.type,
        last4: pm.type === 'card' ? pm.last4Digits : pm.last4BankDigits,
        brand: pm.cardBrand || pm.bankName,
        expiry: pm.expiryMonth ? `${pm.expiryMonth}/${pm.expiryYear}` : null,
        cardHolder: pm.cardholderName,
        accountType: pm.accountType,
        isDefault: pm.isDefault,
        isVerified: pm.isVerified,
      })),
    });
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    res.status(500).json({ message: 'Error fetching payment methods' });
  }
};

// Delete a payment method
export const deletePaymentMethod = async (req, res) => {
  try {
    const { paymentMethodId } = req.params;
    const userId = req.user.id;

    const paymentMethod = await PaymentMethod.findOne({
      _id: paymentMethodId,
      userId,
    });

    if (!paymentMethod) {
      return res.status(404).json({ message: 'Payment method not found' });
    }

    // Detach from Stripe
    try {
      await stripe.paymentMethods.detach(paymentMethod.stripePaymentMethodId);
    } catch (error) {
      console.error('Error detaching from Stripe:', error);
    }

    await PaymentMethod.deleteOne({ _id: paymentMethodId });

    res.json({ success: true, message: 'Payment method deleted' });
  } catch (error) {
    console.error('Error deleting payment method:', error);
    res.status(500).json({ message: 'Error deleting payment method' });
  }
};

// Set default payment method
export const setDefaultPaymentMethod = async (req, res) => {
  try {
    const { paymentMethodId } = req.body;
    const userId = req.user.id;

    const paymentMethod = await PaymentMethod.findOne({
      _id: paymentMethodId,
      userId,
    });

    if (!paymentMethod) {
      return res.status(404).json({ message: 'Payment method not found' });
    }

    await PaymentMethod.updateMany(
      { userId, isDefault: true },
      { isDefault: false },
    );

    paymentMethod.isDefault = true;
    await paymentMethod.save();

    res.json({ success: true, message: 'Default payment method updated' });
  } catch (error) {
    console.error('Error setting default payment method:', error);
    res.status(500).json({ message: 'Error setting default payment method' });
  }
};

// Process payment
export const processPayment = async (req, res) => {
  try {
    const { paymentMethodId, amount, recipientId, description } = req.body;
    const userId = req.user.id;

    // Validation
    if (!paymentMethodId || !amount || !recipientId) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }

    if (userId === recipientId) {
      return res.status(400).json({ message: 'Cannot send to yourself' });
    }

    // Check sender exists
    const sender = await User.findById(userId);
    if (!sender) {
      return res.status(404).json({ message: 'Sender not found' });
    }

    // Check recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient not found' });
    }

    // Get payment method
    const paymentMethod = await PaymentMethod.findOne(
      { _id: paymentMethodId, userId },
      { stripePaymentMethodId: 1 },
    );

    if (!paymentMethod) {
      return res.status(404).json({ message: 'Payment method not found' });
    }

    // Create transaction record (pending)
    const transaction = await Transaction.create({
      fromUser: userId,
      toUser: recipientId,
      amount,
      currency: 'USD',
      description: description || 'Wallet Transfer',
      paymentMethodId,
      status: 'pending',
    });

    try {
      // Process payment with Stripe
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: 'usd',
        payment_method: paymentMethod.stripePaymentMethodId,
        confirm: true,
        return_url: 'finwallet://payment-success',
        metadata: {
          userId: userId.toString(),
          recipientId: recipientId.toString(),
          transactionId: transaction._id.toString(),
        },
      });

      // Update transaction with Stripe info
      transaction.stripePaymentIntentId = paymentIntent.id;
      transaction.status =
        paymentIntent.status === 'succeeded' ? 'succeeded' : 'pending';
      transaction.completedAt = new Date();
      await transaction.save();

      res.json({
        success: paymentIntent.status === 'succeeded',
        transaction: {
          id: transaction._id,
          amount: transaction.amount,
          to: recipient.name,
          status: transaction.status,
          timestamp: transaction.createdAt,
        },
        paymentStatus: paymentIntent.status,
        message:
          paymentIntent.status === 'succeeded'
            ? 'Payment successful!'
            : 'Payment requires further authentication',
      });
    } catch (stripeError) {
      // Update transaction as failed
      transaction.status = 'failed';
      transaction.failureReason = stripeError.message;
      transaction.failureCode = stripeError.code;
      await transaction.save();

      console.error('Stripe payment error:', stripeError);
      res.status(400).json({
        success: false,
        message: stripeError.message,
        code: stripeError.code,
      });
    }
  } catch (error) {
    console.error('Payment processing error:', error);
    res.status(500).json({ message: 'Error processing payment' });
  }
};

// Get transaction history
export const getTransactionHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 10, skip = 0 } = req.query;

    const transactions = await Transaction.find({
      $or: [{ fromUser: userId }, { toUser: userId }],
    })
      .populate('fromUser', 'name email')
      .populate('toUser', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .select('-stripePaymentIntentId');

    const total = await Transaction.countDocuments({
      $or: [{ fromUser: userId }, { toUser: userId }],
    });

    res.json({
      transactions: transactions.map(t => ({
        id: t._id,
        from: t.fromUser.name,
        to: t.toUser.name,
        amount: t.amount,
        status: t.status,
        timestamp: t.createdAt,
        type: t.fromUser._id.toString() === userId ? 'sent' : 'received',
      })),
      total,
      hasMore: skip + parseInt(limit) < total,
    });
  } catch (error) {
    console.error('Error fetching transaction history:', error);
    res.status(500).json({ message: 'Error fetching transactions' });
  }
};

// Webhook handler for Stripe events
export const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (error) {
    console.error('Webhook signature verification failed:', error.message);
    return res.sendStatus(400);
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;
      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
};

// Helper: Handle payment succeeded
async function handlePaymentSucceeded(paymentIntent) {
  const transactionId = paymentIntent.metadata?.transactionId;

  if (transactionId) {
    await Transaction.findByIdAndUpdate(transactionId, {
      status: 'succeeded',
      completedAt: new Date(),
    });

    console.log(`Payment succeeded for transaction: ${transactionId}`);
  }
}

// Helper: Handle payment failed
async function handlePaymentFailed(paymentIntent) {
  const transactionId = paymentIntent.metadata?.transactionId;

  if (transactionId) {
    await Transaction.findByIdAndUpdate(transactionId, {
      status: 'failed',
      failureReason: paymentIntent.last_payment_error?.message,
      failureCode: paymentIntent.last_payment_error?.code,
    });

    console.log(`Payment failed for transaction: ${transactionId}`);
  }
}
