import Stripe from 'stripe';
import PaymentMethod from '../models/PaymentMethod.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';

// Helper function to safely instantiate Stripe on-demand
const getStripeInstance = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error(
      'CRITICAL: STRIPE_SECRET_KEY is missing from environment variables!',
    );
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY);
};

// Add a new card
export const addCard = async (req, res) => {
  const stripe = getStripeInstance(); // Defines 'stripe' locally for this function

  try {
    const { paymentMethodId, isDefault } = req.body;
    const userId = req.user.id;

    if (!paymentMethodId) {
      return res.status(400).json({ message: 'Payment method ID required' });
    }

    if (!paymentMethodId.startsWith('pm_')) {
      return res.status(400).json({
        message: 'Invalid payment method format',
        details: 'Payment method ID should start with pm_',
      });
    }

    // Fetch user to manage or generate their Stripe Customer ID mapping
    const currentUser = await User.findById(userId);
    if (!currentUser) {
      return res
        .status(404)
        .json({ message: 'User record not found in system' });
    }

    let stripeCustomerId = currentUser.stripeCustomerId;

    // Check if Stripe Customer profile needs initialization
    if (!stripeCustomerId) {
      const userEmail =
        currentUser.email || req.user.email || 'no-email@provided.com';
      console.log('Generating persistent Stripe Customer for:', userEmail);

      const customer = await stripe.customers.create({
        email: userEmail,
        metadata: { userId: userId.toString() },
      });
      stripeCustomerId = customer.id;

      currentUser.stripeCustomerId = stripeCustomerId;
      await currentUser.save();
    }

    // Bind the frontend PaymentMethod permanently to the customer profile
    try {
      await stripe.paymentMethods.attach(paymentMethodId, {
        customer: stripeCustomerId,
      });

      if (isDefault) {
        await stripe.customers.update(stripeCustomerId, {
          invoice_settings: { default_payment_method: paymentMethodId },
        });
      }
    } catch (stripeAttachError) {
      console.error('Stripe Attach Failure:', stripeAttachError.message);
      return res.status(400).json({
        message: 'Stripe rejected attaching this payment method',
        details: stripeAttachError.message,
      });
    }

    // Verify confirmation state back from Stripe
    let paymentMethod;
    try {
      paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);
    } catch (stripeError) {
      return res.status(400).json({
        message: 'Invalid payment method',
        details: stripeError.message,
      });
    }

    // Ensure duplicates aren't processed locally
    const existingCard = await PaymentMethod.findOne({
      stripePaymentMethodId: paymentMethodId,
      userId,
    });

    if (existingCard) {
      return res.status(400).json({ message: 'Card already added' });
    }

    if (isDefault) {
      await PaymentMethod.updateMany(
        { userId, isDefault: true },
        { isDefault: false },
      );
    }

    // Store masked attributes in our application database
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
    console.error('CRITICAL BACKEND 500 ERROR:', error);
    res
      .status(500)
      .json({ message: 'Error adding card', details: error.message });
  }
};

// Process payment
export const processPayment = async (req, res) => {
  const stripe = getStripeInstance(); // Defines 'stripe' locally for this function

  try {
    const { paymentMethodId, amount, recipientId, description } = req.body;
    const userId = req.user.id;

    if (!paymentMethodId || !amount || !recipientId) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (amount <= 0) return res.status(400).json({ message: 'Invalid amount' });
    if (userId === recipientId)
      return res.status(400).json({ message: 'Cannot send to yourself' });

    const sender = await User.findById(userId);
    const recipient = await User.findById(recipientId);

    if (!sender || !recipient) {
      return res.status(404).json({ message: 'User records mismatch' });
    }

    const paymentMethod = await PaymentMethod.findOne(
      { _id: paymentMethodId, userId },
      { stripePaymentMethodId: 1 },
    );

    if (!paymentMethod) {
      return res.status(404).json({ message: 'Payment method not found' });
    }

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
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency: 'usd',
        payment_method: paymentMethod.stripePaymentMethodId,
        customer: sender.stripeCustomerId,
        confirm: true,
        off_session: false,
        automatic_payment_methods: {
          enabled: true,
          allow_redirects: 'never',
        },
        return_url: 'finwallet://payment-success',
        metadata: {
          userId: userId.toString(),
          recipientId: recipientId.toString(),
          transactionId: transaction._id.toString(),
        },
      });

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
            : 'Payment verification required',
      });
    } catch (stripeError) {
      transaction.status = 'failed';
      transaction.failureReason = stripeError.message;
      transaction.failureCode = stripeError.code;
      await transaction.save();

      console.error('Stripe processing error:', stripeError);
      res
        .status(400)
        .json({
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

// Keeping original boilerplates below unaltered but safely mapped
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
    res.status(500).json({ message: 'Error fetching payment methods' });
  }
};

export const deletePaymentMethod = async (req, res) => {
  try {
    const { paymentMethodId } = req.params;
    const userId = req.user.id;
    const paymentMethod = await PaymentMethod.findOne({
      _id: paymentMethodId,
      userId,
    });

    if (!paymentMethod)
      return res.status(404).json({ message: 'Payment method not found' });

    try {
      const stripe = getStripeInstance();
      await stripe.paymentMethods.detach(paymentMethod.stripePaymentMethodId);
    } catch (error) {
      console.error('Stripe Detach Error trace context:', error);
    }

    await PaymentMethod.deleteOne({ _id: paymentMethodId });
    res.json({ success: true, message: 'Payment method deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting payment method' });
  }
};

export const setDefaultPaymentMethod = async (req, res) => {
  try {
    const { paymentMethodId } = req.body;
    const userId = req.user.id;
    const paymentMethod = await PaymentMethod.findOne({
      _id: paymentMethodId,
      userId,
    });

    if (!paymentMethod)
      return res.status(404).json({ message: 'Payment method not found' });

    await PaymentMethod.updateMany(
      { userId, isDefault: true },
      { isDefault: false },
    );
    paymentMethod.isDefault = true;
    await paymentMethod.save();

    res.json({ success: true, message: 'Default payment method updated' });
  } catch (error) {
    res.status(500).json({ message: 'Error setting default payment method' });
  }
};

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
    res.status(500).json({ message: 'Error fetching transactions' });
  }
};

export const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  let event;

  try {
    const stripe = getStripeInstance();
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (error) {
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
    }
    res.json({ received: true });
  } catch (error) {
    res.status(500).json({ error: 'Webhook handler failed' });
  }
};

async function handlePaymentSucceeded(paymentIntent) {
  const transactionId = paymentIntent.metadata?.transactionId;
  if (transactionId) {
    await Transaction.findByIdAndUpdate(transactionId, {
      status: 'succeeded',
      completedAt: new Date(),
    });
  }
}

async function handlePaymentFailed(paymentIntent) {
  const transactionId = paymentIntent.metadata?.transactionId;
  if (transactionId) {
    await Transaction.findByIdAndUpdate(transactionId, {
      status: 'failed',
      failureReason: paymentIntent.last_payment_error?.message,
      failureCode: paymentIntent.last_payment_error?.code,
    });
  }
}
