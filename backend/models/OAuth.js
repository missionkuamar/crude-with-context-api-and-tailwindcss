const mongoose = require('mongoose');

const oauthSchema = new mongoose.Schema({
  provider: {
    type: String,
    enum: ['google', 'facebook', 'github'],
    required: true
  },
  providerId: {
    type: String,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  accessToken: {
    type: String,
    required: true
  },
  refreshToken: String,
  expiresAt: Date,
  profile: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for unique provider + providerId combination
oauthSchema.index({ provider: 1, providerId: 1 }, { unique: true });

module.exports = mongoose.model('OAuth', oauthSchema);