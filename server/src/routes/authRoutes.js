const express = require("express");

const router = express.Router();

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

// Register
router.post("/register", registerUser);
router.post("/signup", registerUser);

// Login
router.post("/login", loginUser);

module.exports = router;
