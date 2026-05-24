import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  gig: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Gig',
    required: true
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  freelancer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'disputed'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['razorpay', 'stripe', 'paypal'],
    required: true
  },
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  paymentGatewayResponse: mongoose.Schema.Types.Mixed,
  escrow: {
    isHeld: {
      type: Boolean,
      default: true
    },
    releasedAt: Date,
    releaseReason: String
  },
  invoice: {
    number: String,
    url: String // Cloudinary or generated PDF URL
  },
  refund: {
    amount: Number,
    reason: String,
    processedAt: Date,
    transactionId: String
  },
  fees: {
    platform: Number,
    paymentGateway: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
paymentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Indexes
paymentSchema.index({ gig: 1 });
paymentSchema.index({ client: 1 });
paymentSchema.index({ freelancer: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ createdAt: -1 });

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;