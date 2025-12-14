const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    trim: true,
  },
  status: {
    type: String,
    enum: ['open', 'assigned', 'in-progress', 'closed'],
    default: 'open',
  },
  office: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Office',
    required: true,
  },
  workstation: {
    type: String,
    trim: true,
  },
  geolocation: {
    latitude: {
      type: Number,
    },
    longitude: {
      type: Number,
    },
  },
  media: [{
    type: {
      type: String,
      enum: ['image', 'video'],
    },
    url: String,
    filename: String,
  }],
  tags: [{
    type: String,
    trim: true,
  }],
  aiAnalysis: {
    description: String,
    suggestedTags: [String],
    confidence: Number,
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Index for efficient queries
reportSchema.index({ userId: 1, status: 1 });
reportSchema.index({ assignedTo: 1, status: 1 });
reportSchema.index({ status: 1 });

module.exports = mongoose.model('Report', reportSchema);

