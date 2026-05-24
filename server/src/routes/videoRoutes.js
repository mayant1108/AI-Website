const express = require("express");
const multer = require("multer");

const {
  downloadVideoContent,
  editVideo,
  generateVideo,
  getVideoStatus,
} = require("../controllers/videoController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
});

router.post(
  "/generate",
  authMiddleware,
  upload.fields([{ name: "referenceImage", maxCount: 1 }]),
  generateVideo
);
router.post(
  "/edit",
  authMiddleware,
  upload.fields([{ name: "video", maxCount: 1 }]),
  editVideo
);
router.get("/:videoId", authMiddleware, getVideoStatus);
router.get("/:videoId/content", authMiddleware, downloadVideoContent);

module.exports = router;
