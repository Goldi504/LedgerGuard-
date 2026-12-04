
import Redis from "ioredis";

let redisClient = null;
let isConnected = false;

export function getRedisClient() {
  if (redisClient) {
    return {
      client: redisClient,
      isConnected: () => isConnected,
    };
  }

  const redisUrl = process.env.REDIS_URL;

  if (process.env.NODE_ENV === "test" || !redisUrl) {
    return {
      client: null,
      isConnected: () => false,
    };
  }

  try {
    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 1,
      retryStrategy(times) {
        if (times > 5) return null;
        return Math.min(times * 1000, 5000);
      },
      lazyConnect: true,
      enableOfflineQueue: false,
      connectTimeout: 10000,
    });

    redisClient.on("connect", () => {
      console.log("[Redis] Connection established");
    });

    redisClient.on("ready", () => {
      isConnected = true;
      console.log("[Redis] Ready to accept commands");
    });

    redisClient.on("error", (error) => {
      isConnected = false;
      console.error("[Redis] Connection error:", error.message);
    });

    redisClient.on("close", () => {
      isConnected = false;
      console.warn("[Redis] Connection closed");
    });

    redisClient.on("end", () => {
      isConnected = false;
      console.warn("[Redis] Connection ended");
    });

    redisClient.connect().catch((error) => {
      isConnected = false;
      console.error("[Redis] Initial connection failed:", error.message);
    });
  } catch (error) {
    redisClient = null;
    isConnected = false;
    console.error("[Redis] Initialization failed:", error.message);
  }

  return {
    client: redisClient,
    isConnected: () => isConnected,
  };
}

export async function disconnectRedis() {
  if (redisClient) {
    try {
      await redisClient.quit();
    } catch (error) {
      console.error("[Redis] Shutdown error:", error.message);
    }

    redisClient = null;
    isConnected = false;
  }
}
