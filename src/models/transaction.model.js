const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true,
        index: true
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true,
        index: true
    },
    status: {
        type: String,
        enum: { 
            values: ['PENDING', 'COMPLETED', 'FAILED', 'REVERSED'], message: 'Status can be either PENDING, COMPLETED, or FAILED'
        },
        default: 'PENDING'
    },
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: [0, 'Amount must be a positive number']
    },
    idempotencyKey: {
        type: String,
        required: [true, 'Idempotency key is required'],
        unique: true,
        index: true
    }
}, {
    timestamps: true
});

const transactionModel = mongoose.model('Transaction', transactionSchema);

module.exports = transactionModel;