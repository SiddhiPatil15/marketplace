import mongoose from 'mongoose';

const gigSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  subcategory: String,
  skills: [{
    type: String,
    trim: true
  }],
  budget: {
    min: {
      type: Number,
      required: true,
      min: 1
    },
    max: {
      type: Number,
      required: true,
      min: 1
    },
    type: {
      type: String,
      enum: ['fixed', 'hourly'],
      default: 'fixed'
    }
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'completed', 'cancelled', 'disputed'],
    default: 'open'
  },
  attachments: [{
    name: String,
    url: String, // Cloudinary URL
    type: String
  }],
  deadline: Date,
  location: {
    type: {
      type: String,
      enum: ['remote', 'onsite', 'hybrid']
    },
    country: String,
    city: String
  },
  experienceLevel: {
    type: String,
    enum: ['entry', 'intermediate', 'expert'],
    default: 'intermediate'
  },
  proposals: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Proposal'
  }],
  selectedProposal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Proposal'
  },
  tags: [{
    type: String,
    trim: true
  }],
  views: {
    type: Number,
    default: 0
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
gigSchema.pre('save', function() {
  this.updatedAt = Date.now();
});

// Indexes
gigSchema.index({ category: 1 });
gigSchema.index({ skills: 1 });
gigSchema.index({ status: 1 });
gigSchema.index({ client: 1 });
gigSchema.index({ createdAt: -1 });
gigSchema.index({ budget: 1 });

const Gig = mongoose.model('Gig', gigSchema);

export default Gig;