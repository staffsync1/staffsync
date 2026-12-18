import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import { MongoMemoryServer } from 'mongodb-memory-server';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let memoryServer = null;

/**
 * Connect to MongoDB.
 * - If MONGO_URI points to a reachable server (Atlas, local mongod) → use it.
 * - Otherwise (no MongoDB installed) → start a portable in-memory MongoDB on a
 *   FIXED port (27017) with a persistent data folder, so the seeder and the API
 *   server share the same database and data survives restarts.
 */
const connectDB = async () => {
  // In production a real database is mandatory. Fail immediately with an
  // actionable message when the env var is missing, instead of silently
  // falling back to localhost (which dies a few seconds later).
  if (process.env.NODE_ENV === 'production' && !process.env.MONGO_URI) {
    console.error('FATAL: MONGO_URI is not set.');
    console.error(
      'Add it in your hosting dashboard (Render → staffsync → Environment → MONGO_URI) ' +
        'with your MongoDB Atlas connection string, then redeploy.'
    );
    process.exit(1);
  }

  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/staffsync';
  // Never print credentials into build/runtime logs.
  const safeUri = uri.replace(/\/\/([^:]+):[^@]+@/, '//$1:***@');

  // 1. Try the configured URI first with a short timeout
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
    return;
  } catch (error) {
    console.warn(`Could not connect to ${safeUri} (${error.message})`);
  }

  // 2. A mongod may already be running from another process (e.g. seeder)
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 1500 });
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
    return;
  } catch {
    /* not running — start our own */
  }

  // In production (cloud hosting) there is no fallback database — fail fast
  // with a clear message instead of booting a throwaway in-memory MongoDB.
  if (process.env.NODE_ENV === 'production') {
    console.error(`FATAL: Could not connect to MONGO_URI in production: ${safeUri}`);
    console.error('Set MONGO_URI to your MongoDB Atlas connection string in the hosting dashboard.');
    process.exit(1);
  }

  // 3. Start a persistent local mongod on the default port
  console.log('Starting local MongoDB (mongodb-memory-server) on port 27017...');
  try {
    const dbPath = path.join(__dirname, '..', '.mongo-data');
    const fs = await import('fs');
    if (!fs.existsSync(dbPath)) {
      fs.mkdirSync(dbPath, { recursive: true });
    }
    memoryServer = await MongoMemoryServer.create({
      instance: {
        port: 27017,
        dbPath,
        dbName: 'staffsync',
        launchTimeout: 60000
      }
    });
    await mongoose.connect(memoryServer.getUri('staffsync'));
    console.log(`MongoDB Connected (local persistent): ${memoryServer.getUri('staffsync')}`);
  } catch (error) {
    console.error(`Error starting local MongoDB: ${error.message}`);
    process.exit(1);
  }
};

/** Close connection and stop the local mongod if we started it */
export const stopDB = async () => {
  await mongoose.connection.close();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

export default connectDB;
