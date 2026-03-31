const express = require("express");
const router = express.Router();
const StaffSubject = require("../models/StaffSubject");
const BaseSubject = require("../models/BaseSubject");
const { verifyToken } = require("../middleware/auth");

// =====================================================
// 🔹 ENROLL SUBJECT (Staff Only)
// =====================================================
router.post("/staff-subjects/enroll", verifyToken, async (req, res) => {
  try {
    // Check if user is staff
    if (req.user.role !== "staff") {
      return res.status(403).json({ message: "Only staff can enroll subjects" });
    }

    const { baseSubjectId, section, className } = req.body;

    if (!section) {
      return res.status(400).json({ message: "Section is required" });
    }

    // Check if base subject exists
    const baseSubject = await BaseSubject.findById(baseSubjectId);
    if (!baseSubject) {
      return res.status(404).json({ message: "Base subject not found" });
    }

    if (!baseSubject.isActive) {
      return res.status(400).json({ message: "This subject is no longer active" });
    }

    // Check if staff already enrolled this subject with this section
    const existing = await StaffSubject.findOne({
      baseSubject: baseSubjectId,
      staffId: req.user.id,
      section: section
    });

    if (existing) {
      console.log(`❌ DUPLICATE FOUND: ${req.user.email} already has ${existing.subjectCode} Section ${section}`);
      return res.status(400).json({ 
        message: `You have already enrolled this subject for section ${section}` 
      });
    }

    console.log(`✅ OK TO ENROLL: ${req.user.email} can enroll ${baseSubject.subjectCode} Section ${section}`);

    // Create staff subject enrollment
    const staffSubject = await StaffSubject.create({
      baseSubject: baseSubjectId,
      staffId: req.user.id,
      staffName: req.user.name || "Staff",
      staffEmail: req.user.email,
      department: baseSubject.department,
      regulation: baseSubject.regulation,
      academicYear: baseSubject.academicYear,
      semester: baseSubject.semester,
      yearLevel: baseSubject.yearLevel,
      subjectCode: baseSubject.subjectCode,
      subjectName: baseSubject.subjectName,
      credits: baseSubject.credits,
      subjectType: baseSubject.subjectType,
      threshold: baseSubject.threshold,
      section: section,
      className: className || `${baseSubject.yearLevel}${getOrdinal(baseSubject.yearLevel)} Year ${baseSubject.department} ${section}`
    });

    // Populate base subject details
    await staffSubject.populate("baseSubject");

    res.status(201).json({
      message: `Subject enrolled successfully for section ${section}`,
      staffSubject
    });

  } catch (error) {
    console.error("Error enrolling subject:", error);
    res.status(500).json({ 
      message: error.message || "Error enrolling subject" 
    });
  }
});

// Helper function for ordinal numbers
function getOrdinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

// =====================================================
// 🔹 GET STAFF'S ENROLLED SUBJECTS
// =====================================================
router.get("/staff-subjects/my-subjects", verifyToken, async (req, res) => {
  try {
    // Check if user is staff
    if (req.user.role !== "staff") {
      return res.status(403).json({ message: "Only staff can view their subjects" });
    }

    const { regulation, academicYear } = req.query;

    let filter = { 
      staffId: req.user.id,
      isActive: true
    };
    
    if (regulation) filter.regulation = regulation;
    if (academicYear) filter.academicYear = academicYear;

    const staffSubjects = await StaffSubject.find(filter)
      .populate("baseSubject")
      .sort({ regulation: -1, semester: 1, subjectCode: 1 });

    res.json(staffSubjects);

  } catch (error) {
    console.error("Error fetching staff subjects:", error);
    res.status(500).json({ message: "Error fetching staff subjects" });
  }
});

// =====================================================
// 🔹 GET SINGLE STAFF SUBJECT BY ID
// =====================================================
router.get("/staff-subjects/:id", verifyToken, async (req, res) => {
  try {
    const staffSubject = await StaffSubject.findById(req.params.id)
      .populate("baseSubject")
      .populate("staffId", "name email");

    if (!staffSubject) {
      return res.status(404).json({ message: "Staff subject not found" });
    }

    // Check if user has access (staff can only see their own, admin can see all)
    if (req.user.role === "staff" && staffSubject.staffId._id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(staffSubject);

  } catch (error) {
    console.error("Error fetching staff subject:", error);
    res.status(500).json({ message: "Error fetching staff subject" });
  }
});

// =====================================================
// 🔹 GET ALL STAFF SUBJECTS (Admin Only)
// =====================================================
router.get("/staff-subjects", verifyToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admins can view all staff subjects" });
    }

    const { department, regulation, academicYear, staffId } = req.query;

    let filter = { isActive: true };
    
    if (department) filter.department = department;
    if (regulation) filter.regulation = regulation;
    if (academicYear) filter.academicYear = academicYear;
    if (staffId) filter.staffId = staffId;

    const staffSubjects = await StaffSubject.find(filter)
      .populate("baseSubject")
      .populate("staffId", "name email")
      .sort({ regulation: -1, semester: 1, subjectCode: 1 });

    res.json(staffSubjects);

  } catch (error) {
    console.error("Error fetching staff subjects:", error);
    res.status(500).json({ message: "Error fetching staff subjects" });
  }
});

// =====================================================
// 🔹 UPDATE STAFF SUBJECT (Staff can update their own)
// =====================================================
router.put("/staff-subjects/:id", verifyToken, async (req, res) => {
  try {
    const staffSubject = await StaffSubject.findById(req.params.id);

    if (!staffSubject) {
      return res.status(404).json({ message: "Staff subject not found" });
    }

    // Check if user has access
    if (req.user.role === "staff" && staffSubject.staffId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    const { className, studentCount } = req.body;

    staffSubject.className = className || staffSubject.className;
    staffSubject.studentCount = studentCount !== undefined ? studentCount : staffSubject.studentCount;
    staffSubject.updatedAt = Date.now();

    await staffSubject.save();

    res.json({
      message: "Staff subject updated successfully",
      staffSubject
    });

  } catch (error) {
    console.error("Error updating staff subject:", error);
    res.status(500).json({ message: "Error updating staff subject" });
  }
});

// =====================================================
// 🔹 UNENROLL SUBJECT (Staff can unenroll their own)
// =====================================================
router.delete("/staff-subjects/:id", verifyToken, async (req, res) => {
  try {
    const staffSubject = await StaffSubject.findById(req.params.id);

    if (!staffSubject) {
      return res.status(404).json({ message: "Staff subject not found" });
    }

    // Check if user has access
    if (req.user.role === "staff" && staffSubject.staffId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    // Soft delete
    staffSubject.isActive = false;
    staffSubject.updatedAt = Date.now();
    await staffSubject.save();

    res.json({
      message: "Subject unenrolled successfully"
    });

  } catch (error) {
    console.error("Error unenrolling subject:", error);
    res.status(500).json({ message: "Error unenrolling subject" });
  }
});

module.exports = router;
