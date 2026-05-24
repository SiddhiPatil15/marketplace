import mongoose from 'mongoose';

const disputeSchema = new mongoose.Schema({
  gig: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Gig',
    required: true
  },
  payment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment'
  },
  raisedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  against: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  category: {
    type: String,
    enum: [
      'quality_issue',
      'deadline_missed',
      'communication_issue',
      'payment_issue',
      'scope_change',
      'other'
    ],
    required: true
  },
  status: {
    type: String,
    enum: ['open', 'under_review', 'resolved', 'closed'],
    default: 'open'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  evidence: [{
    name: String,
    url: String, // Cloudinary URL
    type: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  resolution: {
    decision: {
      type: String,
      enum: ['refund_full', 'refund_partial', 'no_refund', 'mediation']
    },
    amount: Number,
    reason: String,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User' // Admin
    },
    resolvedAt: Date
  },
  messages: [{
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    message: String,
    attachments: [{
      name: String,
      url: String,
      type: String
    }],
    sentAt: {
      type: Date,
      default: Date.now
    }
  }],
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
disputeSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Indexes
disputeSchema.index({ gig: 1 });
disputeSchema.index({ raisedBy: 1 });
disputeSchema.index({ against: 1 });
disputeSchema.index({ status: 1 });
disputeSchema.index({ createdAt: -1 });

const Dispute = mongoose.model('Dispute', disputeSchema);

export default Dispute;