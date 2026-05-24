import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  companyName: String,
  companySize: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-1000', '1000+']
  },
  industry: String,
  website: String,
  description: {
    type: String,
    maxlength: 1000
  },
  totalSpent: {
    type: Number,
    default: 0
  },
  activeProjects: {
    type: Number,
    default: 0
  },
  completedProjects: {
    type: Number,
    default: 0
  },
  paymentVerified: {
    type: Boolean,
    default: false
  },
  location: {
    country: String,
    city: String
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
clientSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Indexes
clientSchema.index({ companyName: 1 });
clientSchema.index({ industry: 1 });

const Client = mongoose.model('Client', clientSchema);

export default Client;