const express = require("express");
const router = express.Router();

// Simple test route
router.get("/test-route", (req, res) => {
  console.log("🧪 Test route from testRoutes.js hit!");
  res.json({ message: "Test route working!" });
});

module.exports = router;