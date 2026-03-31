const express = require("express");
const router = express.Router();
const Subject = require("../models/Subject");
const { verifyToken, isAdmin } = require("../middleware/auth");


// ==========================================
// 🔹 Create or Update Subject
// ==========================================
router.post("/create-subject", verifyToken, async (req, res) => {
  try {
    const {
      college,
      department,
      regulation,
      semester,
      yearLevel,
      academicYear,
      subjectCode,
      subjectName,
      credits,
      subjectType,
      threshold,
      className,
      section,
      teacherName
    } = req.body;

    console.log("📝 Creating subject with data:", req.body);

    // Check if user is admin for threshold modification
    if (threshold && req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can set threshold" });
    }

    // Determine if this is admin creating a base subject or staff enrolling
    const isAdminCreated = req.user.role === "admin";

    // For admin: create base subject without enrolledBy
    // For staff: create enrolled subject with enrolledBy
    let subject;

    if (isAdminCreated) {
      // Admin creating base subject
      subject = await Subject.findOne({
        subjectCode,
        regulation,
        academicYear,
        department,
        section: section || "A",
        isAdminCreated: true
      });

      if (!subject) {
        const subjectData = {
          department: department || req.user.department,
          regulation,
          semester: Number(semester),
          yearLevel: Number(yearLevel),
          academicYear,
          subjectCode,
          subjectName,
          credits: Number(credits),
          subjectType: subjectType || "Theory",
          threshold: threshold || 50,
          section: section || "A",
          isAdminCreated: true,
          updatedAt: new Date()
        };

        console.log("✅ Admin creating base subject:", subjectData);
        subject = await Subject.create(subjectData);
        console.log("✅ Base subject created successfully:", subject._id);
      } else {
        // Update existing base subject
        console.log("ℹ️  Base subject exists, updating...");
        subject.department = department || subject.department;
        subject.semester = Number(semester);
        subject.yearLevel = Number(yearLevel);
        subject.subjectName = subjectName;
        subject.credits = Number(credits);
        subject.subjectType = subjectType || subject.subjectType;
        subject.threshold = threshold || subject.threshold;
        subject.section = section || subject.section;
        subject.updatedAt = new Date();
        await subject.save();
        console.log("✅ Base subject updated successfully");
      }
    } else {
      // Staff enrolling subject
      // First check if admin created a base subject
      const baseSubject = await Subject.findOne({
        subjectCode,
        regulation,
        academicYear,
        department,
        isAdminCreated: true
      });

      // Check if staff already enrolled this subject
      subject = await Subject.findOne({
        subjectCode,
        regulation,
        academicYear,
        department,
        section: section || "A",
        enrolledBy: req.user.id
      });

      if (!subject) {
        // Create new enrollment
        const subjectData = {
          department: department || req.user.department,
          regulation,
          semester: Number(semester),
          yearLevel: Number(yearLevel),
          academicYear,
          subjectCode,
          subjectName,
          credits: Number(credits),
          subjectType: subjectType || "Theory",
          threshold: baseSubject ? baseSubject.threshold : 50, // Use admin threshold if exists
          enrolledBy: req.user.id,
          className: className || `${yearLevel}th Year ${department}`,
          section: section || "A",
          teacherName: teacherName || req.user.name,
          isAdminCreated: false,
          updatedAt: new Date()
        };

        console.log("✅ Staff enrolling subject:", subjectData);
        subject = await Subject.create(subjectData);
        console.log("✅ Subject enrolled successfully:", subject._id);
      } else {
        // Update existing enrollment
        console.log("ℹ️  Subject enrollment exists, updating...");
        subject.department = department || subject.department;
        subject.semester = Number(semester);
        subject.yearLevel = Number(yearLevel);
        subject.subjectName = subjectName;
        subject.credits = Number(credits);
        subject.subjectType = subjectType || subject.subjectType;
        subject.className = className || subject.className;
        subject.section = section || subject.section;
        subject.teacherName = teacherName || subject.teacherName;
        
        // Staff cannot update threshold
        if (baseSubject) {
          subject.threshold = baseSubject.threshold;
        }
        
        subject.updatedAt = new Date();
        await subject.save();
        console.log("✅ Subject enrollment updated successfully");
      }
    }

    res.json(subject);

  } catch (error) {
    console.error("❌ Error creating/updating subject:", error);
    res.status(500).json({ 
      message: "Error creating/updating subject",
      error: error.message 
    });
  }
});



// ==========================================
// 🔹 Get Subject (AUTO-FILL ROUTE)
// ==========================================
router.post("/get-subject", verifyToken, async (req, res) => {
  try {
    const { subjectCode, regulation, academicYear } = req.body;

    const subject = await Subject.findOne({
      subjectCode,
      regulation,
      academicYear
    });

    if (!subject) {
      return res.json(null);
    }

    res.json(subject);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching subject" });
  }
});


// ==========================================
// 🔹 Get All Subjects with Filters
// ==========================================
router.get("/subjects", verifyToken, async (req, res) => {
  try {
    const { regulation, department, academicYear, yearLevel } = req.query;
    
    const filter = {};
    if (regulation) filter.regulation = regulation;
    if (department) filter.department = department;
    if (academicYear) filter.academicYear = academicYear;
    if (yearLevel) filter.yearLevel = Number(yearLevel);

    const subjects = await Subject.find(filter)
      .populate("enrolledBy", "name email")
      .sort({ yearLevel: 1, semester: 1 });

    res.json(subjects);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching subjects" });
  }
});


// ==========================================
// 🔹 Get My Subjects (Staff only)
// ==========================================
router.get("/my-subjects", verifyToken, async (req, res) => {
  try {
    const subjects = await Subject.find({ enrolledBy: req.user.id })
      .sort({ createdAt: -1 });

    res.json(subjects);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching your subjects" });
  }
});


// ==========================================
// 🔹 Get Admin Created Subjects (for staff enrollment)
// ==========================================
router.get("/admin-subjects", verifyToken, async (req, res) => {
  try {
    const { regulation, department } = req.query;
    
    const filter = { isAdminCreated: true };
    if (regulation) filter.regulation = regulation;
    if (department) filter.department = department;

    const subjects = await Subject.find(filter)
      .sort({ yearLevel: 1, semester: 1 });

    res.json(subjects);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching admin subjects" });
  }
});


// ==========================================
// 🔹 Update Threshold (Admin Only)
// ==========================================
router.patch("/subjects/:id/threshold", verifyToken, isAdmin, async (req, res) => {
  try {
    const { threshold } = req.body;

    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      { threshold, updatedAt: new Date() },
      { new: true }
    );

    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    res.json(subject);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating threshold" });
  }
});

module.exports = router;
