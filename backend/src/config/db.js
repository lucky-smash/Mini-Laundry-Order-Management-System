import mongoose from "mongoose";

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn("MONGO_URI not set. Starting in MEMORY storage mode.");
    return { mode: "memory", connected: false };
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    console.log("MongoDB connected");
    return { mode: "mongo", connected: true };
  } catch (error) {
    console.warn(
      `MongoDB connection failed (${error.message}). Starting in MEMORY storage mode.`
    );
    return { mode: "memory", connected: false };
  }
};

export default connectDB;
