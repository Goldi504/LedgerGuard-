
import crypto from 'node:crypto';
import mongoose from 'mongoose';

import { Invoice } from '../models/Invoice.js';
import { LedgerEntry } from '../models/LedgerEntry.js';
import { acquireLock } from './lockService.js';

import {
  claimIdempotency,
  markAsCompleted,
  markAsFailed
} from './idempotencyService.js';

function ensureLockOwned(lock) {
  if (lock.isLost()) {
    const error = new Error(
      'Payment processing lock was lost. Please retry.'
    );
    error.statusCode = 503;
    throw error;
  }
}

export async function processPayment({
  tenantId,
  invoiceId,
  amount,
  currency = 'USD',
  paymentMethod = 'SIMULATED_CARD',
  idempotencyKey,
  actorUserId
}) {
  // 1. Validate required input
  if (!tenantId || !mongoose.isValidObjectId(tenantId)) {
    const error = new Error('Valid tenant ID is required');
    error.statusCode = 400;
    throw error;
  }

  if (!invoiceId || !mongoose.isValidObjectId(invoiceId)) {
    const error = new Error('Valid invoice ID is required');
    error.statusCode = 400;
    throw error;
  }

  if (
    typeof idempotencyKey !== 'string' ||
    !idempotencyKey.trim()
  ) {
    const error = new Error('Idempotency-Key header is required');
    error.statusCode = 400;
    throw error;
  }

  if (
    typeof currency !== 'string' ||
    !/^[A-Za-z]{3}$/.test(currency)
  ) {
    const error = new Error(
      'Valid three-letter currency code is required'
    );
    error.statusCode = 400;
    throw error;
  }

  const paymentAmount = Number(amount);
  const normalizedCurrency = currency.toUpperCase();

  if (
    !Number.isSafeInteger(paymentAmount) ||
    paymentAmount <= 0
  ) {
    const error = new Error(
      'Payment amount must be a positive integer in minor units'
    );
    error.statusCode = 400;
    throw error;
  }

  if (
    typeof paymentMethod !== 'string' ||
    !paymentMethod.trim()
  ) {
    const error = new Error('Valid payment method is required');
    error.statusCode = 400;
    throw error;
  }

  const normalizedPaymentMethod = paymentMethod.trim();
  const normalizedIdempotencyKey = idempotencyKey.trim();

  const payload = {
    invoiceId: String(invoiceId),
    amount: paymentAmount,
    currency: normalizedCurrency,
    paymentMethod: normalizedPaymentMethod
  };

  const lockKey = `lock:payment:${tenantId}:${invoiceId}`;

  // 2. Acquire Redis distributed lock
  const lock = await acquireLock(lockKey, 30000);

  if (!lock.acquired) {
    const error = new Error(
      'A payment for this invoice is already in progress. Please retry shortly.'
    );
    error.statusCode = 409;
    throw error;
  }

  let idempotencyClaimed = false;
  let claimId = null;
  let session;

  try {
    ensureLockOwned(lock);

    // 3. Claim idempotency key
    const idempotency = await claimIdempotency(
      tenantId,
      normalizedIdempotencyKey,
      'PROCESS_PAYMENT',
      payload
    );

    if (idempotency.state === 'REPLAY') {
      return {
        ...idempotency.responseData,
        isReplay: true,
        statusCode: idempotency.responseCode || 200
      };
    }

    if (idempotency.state !== 'NEW') {
      const error = new Error(
        idempotency.message || 'Unable to process payment request'
      );

      error.statusCode =
        idempotency.state === 'PROCESSING' ? 409 : 422;

      throw error;
    }

    idempotencyClaimed = true;
    claimId = idempotency.claimId;

    ensureLockOwned(lock);

    // 4. Start MongoDB transaction
    session = await mongoose.startSession();
    session.startTransaction();

    // 5. Find invoice belonging to this tenant
    const invoice = await Invoice.findOne({
      _id: invoiceId,
      tenantId
    }).session(session);

    if (!invoice) {
      const error = new Error(
        'Invoice not found or does not belong to this tenant'
      );
      error.statusCode = 404;
      throw error;
    }

    if (invoice.status === 'paid') {
      const error = new Error(
        `Invoice ${invoice.invoiceNumber} is already paid`
      );
      error.statusCode = 400;
      throw error;
    }

    if (invoice.status === 'cancelled') {
      const error = new Error(
        `Cannot pay cancelled invoice ${invoice.invoiceNumber}`
      );
      error.statusCode = 400;
      throw error;
    }

    // 6. Validate payment amount and currency
    if (paymentAmount !== invoice.total) {
      const error = new Error(
        `Payment amount (${paymentAmount}) must match invoice total (${invoice.total})`
      );
      error.statusCode = 400;
      throw error;
    }

    if (
      typeof invoice.currency !== 'string' ||
      normalizedCurrency !== invoice.currency.toUpperCase()
    ) {
      const error = new Error(
        'Payment currency must match invoice currency'
      );
      error.statusCode = 400;
      throw error;
    }

    ensureLockOwned(lock);

    const transactionId =
      `TXN-PAY-${Date.now()}-${crypto.randomUUID()
        .slice(0, 8)
        .toUpperCase()}`;

    const paidAt = new Date();

    // 7. Update invoice inside transaction
    invoice.status = 'paid';
    invoice.paidAt = paidAt;
    invoice.paymentReference = transactionId;

    await invoice.save({ session });

    // 8. Create ledger entry inside the same transaction
    const [ledgerEntry] = await LedgerEntry.create(
      [{
        tenantId,
        transactionId,
        invoiceId: invoice._id,
        customerId: invoice.customerId,
        type: 'PAYMENT_RECEIVED',
        amount: paymentAmount,
        currency: invoice.currency,
        status: 'completed',
        idempotencyKey: normalizedIdempotencyKey,
        metadata: {
          paymentMethod: normalizedPaymentMethod,
          invoiceNumber: invoice.invoiceNumber,
          actorUserId
        }
      }],
      { session }
    );

    const responseData = {
      success: true,
      message: 'Payment recorded successfully',
      transactionId,
      invoiceId: invoice._id,
      invoiceNumber: invoice.invoiceNumber,
      amount: paymentAmount,
      currency: invoice.currency,
      status: 'paid',
      paidAt,
      ledgerEntryId: ledgerEntry._id,
      isReplay: false
    };

    // 9. Verify lock ownership before completing idempotency
    ensureLockOwned(lock);

    // Complete idempotency in the SAME transaction
    await markAsCompleted(
      tenantId,
      normalizedIdempotencyKey,
      claimId,
      200,
      responseData,
      session
    );

    // 10. Final lock ownership check before database commit
    ensureLockOwned(lock);

    // Invoice, ledger and idempotency completion commit together
    await session.commitTransaction();

    return {
      ...responseData,
      statusCode: 200
    };

  } catch (error) {
    // 11. Roll back database transaction if still active
    if (session?.inTransaction()) {
      try {
        await session.abortTransaction();
      } catch (rollbackError) {
        console.error(
          '[PaymentService] Transaction rollback failed:',
          rollbackError.message
        );
      }
    }

    // Mark only our claimed idempotency request as failed
    // This update happens outside the aborted transaction.
    if (idempotencyClaimed && claimId) {
      await markAsFailed(
        tenantId,
        normalizedIdempotencyKey,
        claimId,
        error
      ).catch((failureError) => {
        console.error(
          '[PaymentService] Failed to update idempotency record:',
          failureError.message
        );
      });
    }

    throw error;

  } finally {
    // 12. Close MongoDB session
    if (session) {
      await session.endSession();
    }

    // 13. Stop heartbeat and release Redis lock
    await lock.release();
  }
}
