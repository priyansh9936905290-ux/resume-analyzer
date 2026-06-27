const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "default_jwt_secret";

function auth(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access denied. Token missing." });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    // Attach user info. Support both .userId and .id patterns for safety
    req.user = {
      ...verified,
      id: verified.userId
    };
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid or expired token." });
  }
}

module.exports = auth;
