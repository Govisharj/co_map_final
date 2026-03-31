const express = require("express");
const router = express.Router();
const Subject = require("../models/Subject");


// ==========================================
// 🔹 Create or Get Subject
// ==========================================
router.post("/create-subject", async (req, res) => {
  try {
    const {
      college,
      semester,
      yearLevel,
      academicYear,
      subjectCode,
      subjectName,
      credits,
      section,
      threshold
    } = req.body;

    // Check if subject already exists
    let subject = await Subject.findOne({
      subjectCode,
      academicYear,
      section
    });

    // If not found, create new
    if (!subject) {
      subject = await Subject.create({
        college,
        semester,
        yearLevel,
        academicYear,
        subjectCode,
        subjectName,
        credits,
        section,
        threshold
      });
    }

    res.status(200).json(subject);

  } catch (error) {
    res.status(500).json({ message: "Error creating subject" });
  }
});


// ==========================================
// 🔹 Get Subject by Code + Year + Section
// ==========================================
router.post("/get-subject", async (req, res) => {
  try {
    const { subjectCode, academicYear } = req.body;

    const subject = await Subject.findOne({
      subjectCode,
      academicYear
    });

    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    res.json(subject);

  } catch (error) {
    res.status(500).json({ message: "Error fetching subject" });
  }
});



// ==========================================
// 🔹 Update Threshold (Admin Only)
// ==========================================
router.put("/update-threshold/:id", async (req, res) => {
  try {
    const { threshold } = req.body;

    const updatedSubject = await Subject.findByIdAndUpdate(
      req.params.id,
      { threshold },
      { new: true }
    );

    if (!updatedSubject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    res.json(updatedSubject);

  } catch (error) {
    res.status(500).json({ message: "Threshold update failed" });
  }
});


// ==========================================
// 🔹 Get All Subjects (Optional)
// ==========================================
router.get("/all-subjects", async (req, res) => {
  try {
    const subjects = await Subject.find();
    res.json(subjects);

  } catch (error) {
    res.status(500).json({ message: "Error fetching subjects" });
  }
});


module.exports = router;
