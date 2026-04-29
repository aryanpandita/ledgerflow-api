const mongoose = require('mongoose');

const tokenBlackListSchema = new mongoose.Schema({
  token: {
    type: String,
    required: [true, 'Token is required'],
    unique: [true, 'Token is already blacklisted']
  }
}, {
    timestamps: true
});

tokenBlackListSchema.index({ createdAt: 1 }, {
    expireAfterSeconds: 60 * 60 * 24 * 3 // Automatically remove blacklisted tokens after 3 days
});


const tokenBlackListModel = mongoose.model('TokenBlackList', tokenBlackListSchema);

module.exports = tokenBlackListModel;