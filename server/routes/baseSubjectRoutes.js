const express = require("express");
const router = express.Router();
const BaseSubject = require("../models/BaseSubject");
const { verifyToken } = require("../middleware/auth");

// =====================================================
// 🔹 CREATE BASE SUBJECT (Admin Only)
// =====================================================
router.post("/base-subjects", verifyToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admins can create base subjects" });
    }

    const {
      department,
      regulation,
      academicYear,
      semester,
      yearLevel,
      subjectCode,
      subjectName,
      credits,
      subjectType,
      numberOfSections,
      threshold,
      section
    } = req.body;

    // Check if base subject already exists
    const existing = await BaseSubject.findOne({
      department,
      regulation,
      subjectCode,
      academicYear,
      semester,
      section
    });

    if (existing) {
      return res.status(400).json({ 
        message: "Base subject already exists for this regulation, department, and section" 
      });
    }

    // Create base subject
    const baseSubject = await BaseSubject.create({
      department,
      regulation,
      academicYear,
      semester,
      yearLevel,
      subjectCode,
      subjectName,
      credits,
      subjectType,
      numberOfSections: numberOfSections || 1,
      threshold: threshold || 50,
      section: section || "A",
      createdBy: req.user.id
    });

    res.status(201).json({
      message: "Base subject created successfully",
      baseSubject
    });

  } catch (error) {
    console.error("Error creating base subject:", error);
    if (error && error.stack) {
      console.error("Stack trace:", error.stack);
    }
    res.status(500).json({ 
      message: error.message || "Error creating base subject",
      stack: error.stack
    });
  }
});

// =====================================================
// 🔹 GET ALL BASE SUBJECTS (Admin Only)
// =====================================================
router.get("/base-subjects", verifyToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admins can view base subjects" });
    }

    const { department, regulation, academicYear, semester } = req.query;

    let filter = { isActive: true };
    
    if (department) filter.department = department;
    if (regulation) filter.regulation = regulation;
    if (academicYear) filter.academicYear = academicYear;
    if (semester) filter.semester = parseInt(semester);

    const baseSubjects = await BaseSubject.find(filter)
      .populate("createdBy", "name email")
      .sort({ regulation: -1, semester: 1, subjectCode: 1 });

    res.json(baseSubjects);

  } catch (error) {
    console.error("Error fetching base subjects:", error);
    res.status(500).json({ message: "Error fetching base subjects" });
  }
});

// =====================================================
// 🔹 GET BASE SUBJECTS FOR STAFF ENROLLMENT (Staff can view)
// =====================================================
router.get("/base-subjects/for-enrollment", verifyToken, async (req, res) => {
  try {
    const { department, regulation, academicYear } = req.query;

    let filter = { isActive: true };
    
    if (department) filter.department = department;
    if (regulation) filter.regulation = regulation;
    if (academicYear) filter.academicYear = academicYear;

    const baseSubjects = await BaseSubject.find(filter)
      .select("-createdBy")
      .sort({ regulation: -1, semester: 1, subjectCode: 1 });

    res.json(baseSubjects);

  } catch (error) {
    console.error("Error fetching base subjects:", error);
    res.status(500).json({ message: "Error fetching base subjects" });
  }
});

// =====================================================
// 🔹 UPDATE BASE SUBJECT (Admin Only)
// =====================================================
router.put("/base-subjects/:id", verifyToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admins can update base subjects" });
    }

    const { threshold, isActive } = req.body;

    const baseSubject = await BaseSubject.findByIdAndUpdate(
      req.params.id,
      { 
        threshold,
        isActive,
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (!baseSubject) {
      return res.status(404).json({ message: "Base subject not found" });
    }

    res.json({
      message: "Base subject updated successfully",
      baseSubject
    });

  } catch (error) {
    console.error("Error updating base subject:", error);
    res.status(500).json({ message: "Error updating base subject" });
  }
});

// =====================================================
// 🔹 DELETE BASE SUBJECT (Admin Only - Soft delete)
// =====================================================
router.delete("/base-subjects/:id", verifyToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admins can delete base subjects" });
    }

    const baseSubject = await BaseSubject.findByIdAndUpdate(
      req.params.id,
      { isActive: false, updatedAt: Date.now() },
      { new: true }
    );

    if (!baseSubject) {
      return res.status(404).json({ message: "Base subject not found" });
    }

    res.json({
      message: "Base subject deactivated successfully"
    });

  } catch (error) {
    console.error("Error deleting base subject:", error);
    res.status(500).json({ message: "Error deleting base subject" });
  }
});

module.exports = router;
