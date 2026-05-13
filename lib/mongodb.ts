import mongoose, { Connection } from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI as string;

interface MongooseCache {
  conn: Connection | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache;
}

// next.js hot reloads modules constantly in dev, so we stash the
// connection on the global object to avoid opening a new one every time
if (!global.mongooseCache) {
  global.mongooseCache = { conn: null, promise: null };
}

const cached: MongooseCache = global.mongooseCache;

async function connectDB(): Promise<Connection> {
  // already connected, just return it
  if (cached.conn) {
    return cached.conn;
  }

  // validate that MONGODB_URI is defined before attempting connection
  if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
  }

  // if two requests come in at the same time, don't open two connections —
  // just wait for the one that's already in progress
  if (!cached.promise) {
    cached.promise = mongoose
        .connect(MONGODB_URI, {
          bufferCommands: false,
          maxPoolSize: 10,
          minPoolSize: 2,
        })
        .catch(async (err: Error & { code?: string }) => {
          // If SRV DNS lookup fails, try connecting without SRV
          if (err?.code === 'ECONNREFUSED' && MONGODB_URI.includes('mongodb+srv')) {
            console.warn('SRV DNS lookup failed, attempting direct connection...');
            const directURI = MONGODB_URI.replace('mongodb+srv://', 'mongodb://');
            cached.promise = null;
            return mongoose.connect(directURI, {
              bufferCommands: false,
              maxPoolSize: 10,
              minPoolSize: 2,
              authSource: 'admin',
            });
          }
          // clear the failed promise so the next call can try again
          cached.promise = null;
          throw err;
        });
  }

  try {
    const mongooseInstance = await cached.promise;
    cached.conn = mongooseInstance.connection;
  } catch (err) {
    console.error('MongoDB connection error:', err);
    throw err;
  }

  return cached.conn;
}

export default connectDB;