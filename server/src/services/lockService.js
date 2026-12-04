
import crypto from 'node:crypto';
import { getRedisClient } from '../config/redis.js';

const RELEASE_LOCK_LUA = `
if redis.call("get", KEYS[1]) == ARGV[1] then
  return redis.call("del", KEYS[1])
else
  return 0
end
`;

const RENEW_LOCK_LUA = `
if redis.call("get", KEYS[1]) == ARGV[1] then
  return redis.call("pexpire", KEYS[1], ARGV[2])
else
  return 0
end
`;

/**
 * Acquires a distributed Redis lock and automatically renews it.
 */
export async function acquireLock(lockKey, ttlMs = 30000) {
  if (!lockKey || !Number.isInteger(ttlMs) || ttlMs <= 0) {
    const error = new Error('Valid lock key and TTL are required');
    error.statusCode = 400;
    throw error;
  }

  const { client, isConnected } = getRedisClient();

  if (!client || !isConnected()) {
    const error = new Error(
      'Payment processing is temporarily unavailable because Redis is not connected'
    );
    error.statusCode = 503;
    throw error;
  }

  const token = crypto.randomUUID();

  try {
    const result = await client.set(
      lockKey,
      token,
      'PX',
      ttlMs,
      'NX'
    );

    if (result !== 'OK') {
      return {
        acquired: false,
        token: null,
        isLost: () => false,
        release: async () => false
      };
    }

    let lockLost = false;
    let released = false;
    let renewing = false;

    // Renew the lock every one-third of its TTL.
    const renewalInterval = Math.max(1000, Math.floor(ttlMs / 3));

    const renewalTimer = setInterval(async () => {
      if (released || lockLost || renewing) return;

      renewing = true;

      try {
        const { client: redisClient, isConnected: connected } =
          getRedisClient();

        if (!redisClient || !connected()) {
          lockLost = true;
          return;
        }

        const renewed = await redisClient.eval(
          RENEW_LOCK_LUA,
          1,
          lockKey,
          token,
          ttlMs
        );

        if (renewed !== 1) {
          lockLost = true;
          console.error('[LockService] Lock ownership lost:', lockKey);
        }
      } catch (err) {
        lockLost = true;
        console.error(
          '[LockService] Lock renewal failed:',
          err.message
        );
      } finally {
        renewing = false;
      }
    }, renewalInterval);

    // Do not keep the Node.js process alive only for this timer.
    renewalTimer.unref?.();

    return {
      acquired: true,
      token,

      // Payment service can check whether the lock is still owned.
      isLost: () => lockLost,

      // Stop renewal and release only if the token still matches.
      release: async () => {
        if (released) return false;

        released = true;
        clearInterval(renewalTimer);

        // Wait for an active renewal operation to finish.
        while (renewing) {
          await new Promise(resolve => setTimeout(resolve, 10));
        }

        return releaseLock(lockKey, token);
      }
    };
  } catch (err) {
    const error = new Error(
      'Unable to acquire payment lock. Please retry shortly.'
    );
    error.statusCode = 503;
    throw error;
  }
}

/**
 * Releases a lock only when its ownership token matches.
 */
export async function releaseLock(lockKey, token) {
  if (!lockKey || !token) return false;

  const { client, isConnected } = getRedisClient();

  if (!client || !isConnected()) {
    // Redis will remove the lock automatically after its TTL.
    return false;
  }

  try {
    const result = await client.eval(
      RELEASE_LOCK_LUA,
      1,
      lockKey,
      token
    );

    return result === 1;
  } catch (err) {
    console.warn(
      '[LockService] Unable to release Redis lock:',
      err.message
    );
    return false;
  }
}
