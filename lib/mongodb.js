import "server-only";
import { MongoClient } from "mongodb";

const globalForMongo = globalThis;

export function getMongoClient() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured.");

  if (!globalForMongo.knowmotionMongoClient) {
    globalForMongo.knowmotionMongoClient = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
    });
  }

  return globalForMongo.knowmotionMongoClient;
}

export function getMongoDatabase() {
  const databaseName = process.env.MONGODB_DB_NAME || "knowmotion";
  return getMongoClient().db(databaseName);
}
