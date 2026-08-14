import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer;

const connectWithUri = async (uri) => {
  await mongoose.connect(uri);
};

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error("MONGO_URI is not set");
    }

    try {
      await connectWithUri(mongoUri);
    } catch (err) {
      if (!mongoUri.includes("localhost") && !mongoUri.includes("127.0.0.1")) {
        throw err;
      }

      console.warn("Local MongoDB is unavailable, starting an in-memory MongoDB for development...");
      memoryServer = await MongoMemoryServer.create();
      await connectWithUri(memoryServer.getUri());
    }

    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  }
};
