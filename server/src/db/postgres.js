import pg from "pg";
import config from "../config/config.js";
import logger from "../utils/logger.js";

const { Pool } = pg;

let pool = null;
let overridePool = null;

export function setPgPool(customPool) {
  overridePool = customPool;
}

export function getPgPool() {
  if (overridePool) return overridePool;
  if (!config.DATABASE_URL) return null;

  if (!pool) {
    pool = new Pool({
      connectionString: config.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
    pool.on("error", (err) => {
      logger.warn({ err: err.message }, "Postgres pool error");
    });
  }
  return pool;
}

export async function queryPg(text, params = []) {
  const activePool = getPgPool();
  if (!activePool) {
    return { rows: [] };
  }
  return activePool.query(text, params);
}
