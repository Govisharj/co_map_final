const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key_change_in_production";

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    console.log(`❌ No authorization header for: ${req.method} ${req.path}`);
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1]; // Bearer <token>
  
  if (!token) {
    console.log(`❌ No token in authorization header for: ${req.method} ${req.path}`);
    return res.status(401).json({ message: "Invalid token format" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    console.log(`✅ Auth success for: ${req.method} ${req.path} - User: ${decoded.email}`);
    next();
  } catch (error) {
    console.log(`❌ Token verification failed for: ${req.method} ${req.path} - Error: ${error.message}`);
    return res.status(401).json({ message: "Invalid token" });
  }
};

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied. Admin only." });
  }
  next();
};

module.exports = { verifyToken, isAdmin, JWT_SECRET };
