export function isAuthConfigured() {
  return Boolean(process.env.MONGODB_URI)
    && Boolean(process.env.BETTER_AUTH_URL)
    && Boolean(process.env.BETTER_AUTH_SECRET && process.env.BETTER_AUTH_SECRET.length >= 32);
}
