const express = require("express");
const router = express.Router();
const Regulation = require("../models/Regulation");
const { verifyToken, isAdmin } = require("../middleware/auth");

// Get all regulations
router.get("/regulations", verifyToken, async (req, res) => {
  try {
    const regulations = await Regulation.find().sort({ startYear: -1 });
    res.json(regulations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching regulations" });
  }
});

// Get active regulations
router.get("/regulations/active", verifyToken, async (req, res) => {
  try {
    const regulations = await Regulation.find({ isActive: true }).sort({ startYear: -1 });
    res.json(regulations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching active regulations" });
  }
});

// Create regulation (Admin only)
router.post("/regulations", verifyToken, isAdmin, async (req, res) => {
  try {
    const { code, name, startYear, endYear, department, description } = req.body;

    const regulation = await Regulation.create({
      code,
      name,
      startYear,
      endYear,
      department,
      description
    });

    res.status(201).json(regulation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating regulation" });
  }
});

// Update regulation (Admin only)
router.put("/regulations/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    const regulation = await Regulation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(regulation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating regulation" });
  }
});

module.exports = router;
