const transactionModel = require("../models/transaction.model.js");
const ledgerModel = require("../models/ledger.model.js");
const emailService = require("../services/email.service.js");
const accountModel = require("../models/account.model.js");
const mongoose = require("mongoose");
const userModel = require("../models/user.model.js");

/**
 * - @desc Create a new transaction
 * - @route POST /api/transactions
 * - @access Private
 * THE 10 STEP TRANSFER FLOW:
 * 1. Validate the request body (amount, fromAccountId, toAccountId)
 * 2. Validate idempotency key (if provided) to prevent duplicate transactions
 * 3. Check account status
 * 4. Derive sender balance from the ledger
 * 5. Create transaction record with status "pending"
 * 6. Create DEBIT entry in the ledger for the sender account
 * 7. Create CREDIT entry in the ledger for the receiver account
 * 8. Update transaction status to "completed"
 * 9. Commit mongodb session
 * 10. send email notifications to both parties
 */

async function createTransaction(req, res) {
  const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

  // Step 1: Validate request body
  if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const fromUserAccount = await accountModel.findOne({ _id: fromAccount });
  if (!fromUserAccount) {
    return res.status(404).json({ message: "Sender account not found" });
  }

  const toUserAccount = await accountModel.findOne({ _id: toAccount });
  if (!toUserAccount) {
    return res.status(404).json({ message: "Receiver account not found" });
  }

  // Step 2: Validate idempotency key

  const isTransactionAlreadyExists = await transactionModel.findOne({
    idempotencyKey: idempotencyKey,
  });
  if (isTransactionAlreadyExists) {
    if (isTransactionAlreadyExists.status === "COMPLETED") {
      return res.status(200).json({
        message: "Transaction already completed",
        transaction: isTransactionAlreadyExists,
      });
    }

    if (isTransactionAlreadyExists.status === "PENDING") {
      return res.status(400).json({
        message: "Transaction with this idempotency key is already pending",
      });
    }

    if (isTransactionAlreadyExists.status === "FAILED") {
      return res.status(400).json({
        message: "Transaction with this idempotency key has already failed",
      });
    }

    if (isTransactionAlreadyExists.status === "REVERSED") {
      return res.status(500).json({
        message:
          "Transaction with this idempotency key has already been reversed,PLEASE TRY AGAIN LATER",
      });
    }
  }

  // Step 3: Check account status
  if (fromUserAccount.status !== "ACTIVE") {
    return res.status(400).json({ message: "Sender account is not active" });
  }

  if (toUserAccount.status !== "ACTIVE") {
    return res.status(400).json({ message: "Receiver account is not active" });
  }

  // Step 4: Derive sender balance from the ledger
  const balance = await fromUserAccount.getBalance();
  if (balance < amount) {
    return res.status(400).json({
      message: `Insufficient balance. Available: ${balance}, Requested: ${amount}`,
    });
  }

  // Step 5: Create transaction record with status "pending"
  const session = await mongoose.startSession();

let transaction;

try {
  await session.withTransaction(async () => {

    transaction = new transactionModel({
      fromAccount,
      toAccount,
      amount,
      idempotencyKey,
      status: "PENDING"
    });

    await transaction.save({ session });

    await ledgerModel.create([{
      account: fromAccount,
      amount,
      type: "DEBIT",
      transaction: transaction._id
    }], { session });

    await ledgerModel.create([{
      account: toAccount,
      amount,
      type: "CREDIT",
      transaction: transaction._id
    }], { session });

    transaction.status = "COMPLETED";
    await transaction.save({ session });
  });

} catch (error) {
  await session.abortTransaction();
  session.endSession();
  return res.status(500).json({ message: error.message });
}

session.endSession();

res.status(201).json({
  message: "Transaction completed successfully",
  transaction
});
  // Step 10: send email notifications to both parties
(async () => {
  try {
    const toUser = await userModel.findById(toUserAccount.user);

    await emailService.sendDebitEmail({
      to: req.user.email,
      name: req.user.name,
      amount,
      toAccount
    });

    await emailService.sendCreditEmail({
      to: toUser.email,
      name: toUser.name,
      amount,
      fromAccount: fromAccount
    });

  } catch (err) {
    console.error("Email failed:", err);
  }
})();
}

async function createInititalFundsTransaction(req, res) {
  const { toAccount, amount, idempotencyKey } = req.body;

  // Step 1: Validate request body
  if (!toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const toUserAccount = await accountModel.findOne({ _id: toAccount });
  if (!toUserAccount) {
    return res.status(404).json({ message: "Receiver account not found" });
  }

  const systemUser = await userModel.findOne({ systemUser: true });

  if (!systemUser) {
    return res.status(404).json({ message: "System user not found" });
  }

  const fromUserAccount = await accountModel.findOne({ user: systemUser._id });

  if (!fromUserAccount) {
    return res.status(404).json({ message: "System account not found" });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  const transaction = new transactionModel({
    fromAccount: fromUserAccount._id,
    toAccount: toAccount,
    amount: amount,
    idempotencyKey: idempotencyKey,
    status: "PENDING",
  });
  await transaction.save({ session });

  const creditLedgerEntry = await ledgerModel.create(
    [
      {
        account: toAccount,
        amount: amount,
        type: "CREDIT",
        transaction: transaction._id,
      },
    ],
    { session },
  );

  const debitLedgerEntry = await ledgerModel.create(
    [
      {
        account: fromUserAccount._id,
        amount: amount,
        type: "DEBIT",
        transaction: transaction._id,
      },
    ],
    { session },
  );

  transaction.status = "COMPLETED";
  await transaction.save({ session });

  await session.commitTransaction();
  session.endSession();

  return res.status(201).json({
    message: "Initial funds added successfully",
    transaction: transaction,
  });
}

module.exports = {
  createTransaction,
  createInititalFundsTransaction,
};
