
import crypto from 'node:crypto';
import { IdempotencyRecord } from '../models/IdempotencyRecord.js';

// Sort object keys recursively for consistent payload hashing.
function normalizePayload(value) {
  if (Array.isArray(value)) {
    return value.map(normalizePayload);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map(key => [key, normalizePayload(value[key])])
    );
  }

  return value;
}

export function hashPayload(payload = {}) {
  const canonicalPayload = JSON.stringify(
    normalizePayload(payload)
  );

  return crypto
    .createHash('sha256')
    .update(canonicalPayload)
    .digest('hex');
}

// Describes an existing idempotency record.
function describeExisting(existing, operation, requestHash) {
  if (existing.operation !== operation) {
    return {
      state: 'OPERATION_MISMATCH',
      message: 'Idempotency key was already used for another operation',
      requestHash
    };
  }

  if (existing.requestHash !== requestHash) {
    return {
      state: 'PAYLOAD_MISMATCH',
      message: 'Idempotency key was already used with a different request payload',
      requestHash
    };
  }

  if (existing.status === 'processing') {
    return {
      state: 'PROCESSING',
      message: 'This request is already processing. Please retry shortly.',
      requestHash
    };
  }

  if (existing.status === 'completed') {
    return {
      state: 'REPLAY',
      responseCode: existing.responseCode,
      responseData: existing.responseData,
      requestHash
    };
  }

  return {
    state: 'PROCESSING',
    message: 'Unable to claim this idempotency key. Please retry.',
    requestHash
  };
}

/**
 * Claims a new, failed, or expired idempotency key.
 */
export async function claimIdempotency(
  tenantId,
  key,
  operation,
  payload = {},
  ttlHours = 24
) {
  if (
    !tenantId ||
    typeof key !== 'string' ||
    !key.trim() ||
    typeof operation !== 'string' ||
    !operation.trim()
  ) {
    const error = new Error(
      'Tenant ID, idempotency key and operation are required'
    );
    error.statusCode = 400;
    throw error;
  }

  if (!Number.isFinite(ttlHours) || ttlHours <= 0) {
    const error = new Error('Idempotency TTL must be positive');
    error.statusCode = 400;
    throw error;
  }

  const normalizedKey = key.trim();
  const normalizedOperation = operation.trim();

  const requestHash = hashPayload(payload);
  const claimId = crypto.randomUUID();

  const now = new Date();

  const expiresAt = new Date(
    now.getTime() + ttlHours * 60 * 60 * 1000
  );

  const filter = {
    tenantId,
    key: normalizedKey
  };

  const existing = await IdempotencyRecord.findOne(filter);

  // Existing record found.
  if (existing) {
    const isExpired = existing.expiresAt <= now;

    // An unexpired failed key can only be retried
    // with the original operation and payload.
    if (
      existing.status === 'failed' &&
      !isExpired
    ) {
      if (
        existing.operation !== normalizedOperation ||
        existing.requestHash !== requestHash
      ) {
        return describeExisting(
          existing,
          normalizedOperation,
          requestHash
        );
      }
    }

    // Failed records with matching payload or expired records
    // can be claimed again.
    if (
      existing.status === 'failed' ||
      isExpired
    ) {
      const claimConditions = {
        _id: existing._id,
        $or: [
          {
            status: 'failed',
            operation: normalizedOperation,
            requestHash
          },
          {
            expiresAt: { $lte: now }
          }
        ]
      };

      const claimed = await IdempotencyRecord.findOneAndUpdate(
        claimConditions,
        {
          $set: {
            operation: normalizedOperation,
            requestHash,
            claimId,
            status: 'processing',
            expiresAt,
            responseCode: null,
            responseData: null
          }
        },
        {
          new: true,
          runValidators: true
        }
      );

      if (claimed) {
        return {
          state: 'NEW',
          requestHash,
          claimId
        };
      }

      // Another request may have claimed the key first.
      const latestRecord = await IdempotencyRecord.findOne(filter);

      if (latestRecord) {
        return describeExisting(
          latestRecord,
          normalizedOperation,
          requestHash
        );
      }
    } else {
      return describeExisting(
        existing,
        normalizedOperation,
        requestHash
      );
    }
  }

  // Create a new idempotency record.
  try {
    await IdempotencyRecord.create({
      tenantId,
      key: normalizedKey,
      operation: normalizedOperation,
      requestHash,
      claimId,
      status: 'processing',
      expiresAt
    });

    return {
      state: 'NEW',
      requestHash,
      claimId
    };

  } catch (error) {
    // Another request may have created the same key.
    if (error.code !== 11000) {
      throw error;
    }

    const latestRecord = await IdempotencyRecord.findOne(filter);

    if (!latestRecord) {
      throw error;
    }

    return describeExisting(
      latestRecord,
      normalizedOperation,
      requestHash
    );
  }
}

/**
 * Marks a request as completed only if it owns the claim.
 */

/**
 * Marks a request as completed only if it owns the claim.
 * The optional MongoDB session allows this update to be
 * included in the payment transaction.
 */

export async function markAsCompleted(
  tenantId,
  key,
  claimId,
  responseCode,
  responseData,
  session
) {
  const options = { new: true };

  if (session) {
    options.session = session;
  }

  const record = await IdempotencyRecord.findOneAndUpdate(
    {
      tenantId,
      key,
      claimId,
      status: 'processing'
    },
    {
      $set: {
        status: 'completed',
        responseCode,
        responseData
      }
    },
    options
  );

  if (!record) {
    throw new Error(
      'Could not complete idempotency record: claim ownership lost'
    );
  }

  return record;
}



/**
 * Marks a request as failed only if it owns the claim.
 */
export async function markAsFailed(
  tenantId,
  key,
  claimId,
  error
) {
  if (!claimId) {
    return null;
  }

  return IdempotencyRecord.findOneAndUpdate(
    {
      tenantId,
      key,
      claimId,
      status: 'processing'
    },
    {
      $set: {
        status: 'failed',
        responseData: {
          error: error?.message || 'Operation failed'
        }
      }
    },
    {
      new: true
    }
  );
}
