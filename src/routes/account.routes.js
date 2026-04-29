const express = require('express');
const accountModel = require('../models/account.model');
const authMiddleware = require('../middlewares/auth.middleware.js');
const { createAccountController, getUserAccountsController, getAccountBalanceController } = require('../controllers/account.controller.js');



const router = express.Router();



/**
 * - @route POST /api/accounts
 * - @desc Create a new account
 * - @access Private
 */
router.post("/", authMiddleware.authMiddleware, createAccountController )

/**
 * - @route GET /api/accounts
 * - @desc Get all accounts of the authenticated user
 * - @access Private
 */
router.get("/", authMiddleware.authMiddleware, getUserAccountsController)


/**
 * - @route GET /api/accounts/balance/:accountId
 * - @desc Get the balance of a specific account
 * - @access Private
 */
router.get("/balance/:accountId", authMiddleware.authMiddleware, getAccountBalanceController)

module.exports = router