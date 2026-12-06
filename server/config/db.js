import mongoose from 'mongoose';

let dbConnected = false;
let dbProvider = 'memory-fallback';

export const isDbConnected = () => dbConnected && mongoose.connection.readyState === 1;
export const getDbProvider = () => (isDbConnected() ? dbProvider : 'memory-fallback');

export const connectDB = async () => {
  const uri = process.env.MONGO_URI?.trim();

  if (!uri || uri.includes('<username>') || uri.includes('<password>') || uri.includes('<cluster>')) {
    dbConnected = false;
    dbProvider = 'memory-fallback';
    console.warn(
      '[MongoDB Atlas] MONGO_URI is not configured yet in server/.env. Running in memory demo mode until you paste your MongoDB Atlas URI.'
    );
    return;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    dbConnected = true;
    dbProvider = uri.startsWith('mongodb+srv://') ? 'mongodb-atlas' : 'mongodb';
    console.log(`[MongoDB Atlas] Connected: ${mongoose.connection.host} (${mongoose.connection.name})`);
  } catch (err) {
    dbConnected = false;
    dbProvider = 'memory-fallback';
    console.warn(
      `[MongoDB Atlas] Connection failed (${err.message}). Check your Atlas URI & Network Access IP whitelist. Running in memory demo mode.`
    );
  }
};
