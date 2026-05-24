import mongoose from 'mongoose';

const freelancerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  bio: {
    type: String,
    maxlength: 500
  },
  skills: [{
    type: String,
    trim: true
  }],
  experience: {
    type: String,
    enum: ['entry', 'intermediate', 'expert'],
    default: 'entry'
  },
  hourlyRate: {
    type: Number,
    min: 1
  },
  portfolio: [{
    title: String,
    description: String,
    url: String,
    image: String
  }],
  resume: String, // Cloudinary URL
  socialLinks: {
    linkedin: String,
    github: String,
    website: String
  },
  availability: {
    type: String,
    enum: ['available', 'busy', 'unavailable'],
    default: 'available'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  reputationScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalEarnings: {
    type: Number,
    default: 0
  },
  completedProjects: {
    type: Number,
    default: 0
  },
  responseTime: Number, // in hours
  languages: [{
    language: String,
    proficiency: {
      type: String,
      enum: ['basic', 'conversational', 'fluent', 'native']
    }
  }],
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
freelancerSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Indexes
freelancerSchema.index({ skills: 1 });
freelancerSchema.index({ reputationScore: -1 });
freelancerSchema.index({ hourlyRate: 1 });
freelancerSchema.index({ availability: 1 });

const Freelancer = mongoose.model('Freelancer', freelancerSchema);

export default Freelancer;