// server.js

const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const express = require("express");
const cors = require("cors");

const connectDB = require("./src/config/db");

const authRoutes = require("./src/routes/authRoutes");
const chatRoutes = require("./src/routes/chatRoutes");
const imageRoutes = require("./src/routes/imageRoutes");
const videoRoutes = require("./src/routes/videoRoutes");


const app = express();

// ======================
// Database Connection
// ======================
connectDB();

// ======================
// Middleware
// ======================
app.use(cors());
app.use(express.json());

// ======================
// Routes
// ======================

// Auth Routes
app.use("/api/auth", authRoutes);

// AI Chat Routes
app.use("/api/chat", chatRoutes);

// AI Image Routes
app.use("/api/image", imageRoutes);

// AI Video Routes
app.use("/api/video", videoRoutes);

// ======================
// Home Route
// ======================
app.get("/", (req, res) => {
  res.send("Server Running");
});

// ======================
// Server Start
// ======================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server Started On Port ${PORT}`);
});
