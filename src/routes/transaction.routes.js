const { Router } = require('express');
const authMiddleware = require('../middlewares/auth.middleware.js');
const { createTransaction, createInititalFundsTransaction } = require('../controllers/transaction.controller.js');

const transactionRoutes = Router();

/**
 * - @route POST /api/transactions
 * - @desc Create a new transaction
 * - @access Private
 */
transactionRoutes.post("/", authMiddleware.authMiddleware, createTransaction);

/**
 * - @route POST /api/transactions/system/initial-funds
 * - @desc Create a new transaction for initial funds from system account
 * - @access Private (Only system users)
 */
transactionRoutes.post("/system/initial-funds", authMiddleware.authSystemUserMiddleware, createInititalFundsTransaction);

module.exports = transactionRoutes;