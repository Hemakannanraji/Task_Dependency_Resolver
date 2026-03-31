import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    // Cleanup legacy unique index from Google OAuth (if present).
    try {
      const collection = conn.connection.db.collection("users");
      const indexes = await collection.indexes();
      const hasGoogleIndex = indexes.some((idx) => idx.name === "googleId_1");
      if (hasGoogleIndex) {
        await collection.dropIndex("googleId_1");
        console.log("Dropped legacy index: googleId_1");
      }
    } catch (indexError) {
      console.warn("Index cleanup skipped:", indexError.message);
    }
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
};

export default connectDB;
