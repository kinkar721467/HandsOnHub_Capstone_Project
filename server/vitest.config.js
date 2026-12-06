import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    env: {
      NODE_ENV: "test",
      MONGODB_URI: "mongodb://localhost:27017/handsonhub_test",
      JWT_SECRET: "test-jwt-secret-for-vitest-only",
    },
  },
});
