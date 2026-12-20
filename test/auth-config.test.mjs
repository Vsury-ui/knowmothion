import assert from "node:assert/strict";
import test from "node:test";
import { isAuthConfigured } from "../lib/auth-config.js";

const keys = ["MONGODB_URI", "MONGODB_DB_NAME", "BETTER_AUTH_URL", "BETTER_AUTH_SECRET"];

function withAuthEnv(values, callback) {
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  try {
    for (const key of keys) delete process.env[key];
    Object.assign(process.env, values);
    callback();
  } finally {
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
}

test("auth configuration requires MongoDB, an app URL, and a 32 character secret", () => {
  withAuthEnv({}, () => {
    assert.equal(isAuthConfigured(), false);
  });

  withAuthEnv({
    MONGODB_URI: "mongodb://127.0.0.1:27017",
    BETTER_AUTH_URL: "http://localhost:3000",
    BETTER_AUTH_SECRET: "too-short",
  }, () => assert.equal(isAuthConfigured(), false));

  withAuthEnv({
    MONGODB_URI: "mongodb://127.0.0.1:27017",
    BETTER_AUTH_URL: "http://localhost:3000",
    BETTER_AUTH_SECRET: "a-test-secret-with-at-least-32-characters",
  }, () => assert.equal(isAuthConfigured(), true));
});
