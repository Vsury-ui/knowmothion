import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { getMongoClient, getMongoDatabase } from "./mongodb.js";
import { isAuthConfigured } from "./auth-config.js";

export { isAuthConfigured } from "./auth-config.js";

const globalForAuth = globalThis;

export function getAuth() {
  if (!isAuthConfigured()) {
    throw new Error("Better Auth requires MongoDB and auth environment settings.");
  }

  if (!globalForAuth.knowmotionAuth) {
    const baseURL = process.env.BETTER_AUTH_URL;
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const socialProviders = googleClientId && googleClientSecret
      ? { google: { clientId: googleClientId, clientSecret: googleClientSecret } }
      : {};

    globalForAuth.knowmotionAuth = betterAuth({
      appName: "Knowmotion",
      baseURL,
      secret: process.env.BETTER_AUTH_SECRET,
      database: mongodbAdapter(getMongoDatabase(), { client: getMongoClient() }),
      trustedOrigins: [baseURL],
      emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        maxPasswordLength: 128,
        // V1 does not require email verification until a delivery provider is configured.
        requireEmailVerification: false,
      },
      socialProviders,
      advanced: {
        cookiePrefix: "km",
        useSecureCookies: baseURL.startsWith("https://"),
      },
    });
  }

  return globalForAuth.knowmotionAuth;
}
