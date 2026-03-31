const express = require("express");
const router = express.Router();

// Simple GET route
router.get("/simple-test", (req, res) => {
  console.log("🧪 Simple GET test route hit!");
  res.json({ message: "Simple GET test working!" });
});

// Simple POST route
router.post("/simple-test", (req, res) => {
  console.log("🧪 Simple POST test route hit!");
  res.json({ message: "Simple POST test working!" });
});

module.exports = router;