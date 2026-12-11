import mongoose from 'mongoose';
import { ENV } from './env.js';

let mongod = null;

export const connectDB = async () => {
  try {
    let uri = ENV.MONGODB_URI;

    if (!uri) {
      console.log('No MONGODB_URI provided. Starting in-memory MongoDB server for development...');
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongod = await MongoMemoryServer.create();
        uri = mongod.getUri();
        console.log(`In-memory MongoDB started at: ${uri}`);
      } catch (memErr) {
        console.warn('Could not launch MongoMemoryServer, attempting fallback connection on localhost:27017:', memErr.message);
        uri = 'mongodb://127.0.0.1:27017/okhariindia';
      }
    }

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`MongoDB Connected: ${conn.connection.host} / ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    // Don't crash immediately in dev, allow retries or fallback
    return null;
  }
};

export const closeDB = async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
};

