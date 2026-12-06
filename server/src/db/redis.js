import Redis from "ioredis";
import config from "../config/config.js";
import logger from "../utils/logger.js";

let client = null;
let overrideClient = null;

export function setRedisClient(customClient) {
  overrideClient = customClient;
}

export function getRedisClient() {
  if (overrideClient) return overrideClient;
  if (!config.REDIS_URL) return null;

  if (!client) {
    client = new Redis(config.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    });
    client.on("error", (err) => {
      logger.warn({ err: err.message }, "Redis client error");
    });
  }
  return client;
}

export async function getCacheJson(key) {
  const redis = getRedisClient();
  if (!redis) return null;

  try {
    const raw = await redis.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    logger.warn({ err: err.message, key }, "Redis cache read failed");
    return null;
  }
}

export async function setCacheJson(key, value, ttlSec = config.DASHBOARD_CACHE_TTL_SEC) {
  const redis = getRedisClient();
  if (!redis) return false;

  try {
    await redis.set(key, JSON.stringify(value), "EX", ttlSec);
    return true;
  } catch (err) {
    logger.warn({ err: err.message, key }, "Redis cache write failed");
    return false;
  }
}

export async function delCacheKey(key) {
  const redis = getRedisClient();
  if (!redis) return false;

  try {
    await redis.del(key);
    return true;
  } catch (err) {
    logger.warn({ err: err.message, key }, "Redis cache invalidation failed");
    return false;
  }
}

/**
 * Replaces a Redis sorted set + metadata hash for a leaderboard scope.
 */
export async function replaceLeaderboardZSet(zsetKey, metaKey, entries = []) {
  const redis = getRedisClient();
  if (!redis) return false;

  try {
    await redis.del(zsetKey, metaKey);
    if (entries.length === 0) return true;

    const zaddArgs = [];
    const metaFields = {};
    for (const entry of entries) {
      zaddArgs.push(entry.score, entry.userId);
      metaFields[entry.userId] = JSON.stringify(entry);
    }

    await redis.zadd(zsetKey, ...zaddArgs);
    await redis.hset(metaKey, metaFields);
    return true;
  } catch (err) {
    logger.warn({ err: err.message, zsetKey }, "Redis leaderboard write failed");
    return false;
  }
}

/**
 * Reads a paginated slice from a Redis leaderboard sorted set.
 * Returns null if Redis is unavailable or the sorted set is empty.
 */
export async function getLeaderboardZSetPage(zsetKey, metaKey, { page = 1, limit = 20 }) {
  const redis = getRedisClient();
  if (!redis) return null;

  try {
    const total = Number(await redis.zcard(zsetKey));
    if (!total) return null;

    const start = (page - 1) * limit;
    const stop = start + limit - 1;
    const raw = await redis.zrevrange(zsetKey, start, stop, "WITHSCORES");
    if (!raw || raw.length === 0) {
      return { total, entries: [] };
    }

    const userIds = [];
    const scoresById = new Map();
    for (let i = 0; i < raw.length; i += 2) {
      const uid = raw[i];
      const score = Number(raw[i + 1]);
      userIds.push(uid);
      scoresById.set(uid, score);
    }

    const metaValues = await redis.hmget(metaKey, ...userIds);
    const entries = userIds.map((uid, idx) => {
      const meta = metaValues?.[idx] ? JSON.parse(metaValues[idx]) : {};
      return {
        ...meta,
        userId: uid,
        rank: start + idx + 1,
        score: scoresById.get(uid) ?? meta.score ?? 0,
      };
    });

    return { total, entries };
  } catch (err) {
    logger.warn({ err: err.message, zsetKey }, "Redis leaderboard read failed");
    return null;
  }
}
