const express = require("express");
const multer = require("multer");

const {
  editImage,
  generateImage,
} = require("../controllers/imageController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

router.post("/", authMiddleware, generateImage);
router.post("/generate", authMiddleware, generateImage);
router.post(
  "/edit",
  authMiddleware,
  upload.fields([
    { name: "images", maxCount: 4 },
    { name: "mask", maxCount: 1 },
  ]),
  editImage
);

module.exports = router;


