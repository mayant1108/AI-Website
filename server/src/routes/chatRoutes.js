const express = require("express");

const router = express.Router();

const { chatWithAI } = require("../controllers/chatController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Chat API is running. Use POST /api/chat with Bearer token and JSON body.",
  });
});

router.post("/", authMiddleware, chatWithAI);

module.exports = router;
