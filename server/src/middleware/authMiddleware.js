const jwt = require("jsonwebtoken");
const { getJwtSecret } = require("../config/secrets");

const authMiddleware = (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const token = header.replace("Bearer ", "");
    const decoded = jwt.verify(token, getJwtSecret());

    // decoded expected: { id: userId, iat, exp }
    req.user = { id: decoded.id };
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

module.exports = authMiddleware;

