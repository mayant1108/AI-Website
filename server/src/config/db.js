const mongoose = require("mongoose");

const isValidMongoUri = (value) =>
  typeof value === "string" &&
  (value.startsWith("mongodb://") || value.startsWith("mongodb+srv://"));

const connectDB = async () => {
  try {
    const mongoUriCandidates = [
      process.env.MONGODB_URI,
      process.env.MONGO_URI,
      "mongodb://localhost:27017/mayant",
    ];

    const mongoUri =
      mongoUriCandidates.find(isValidMongoUri) ||
      "mongodb://localhost:27017/mayant";

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
