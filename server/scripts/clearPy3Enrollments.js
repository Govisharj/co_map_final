const mongoose = require("mongoose");
require("dotenv").config();

const Enrollment = require("../models/Enrollment");
const StaffSubject = require("../models/StaffSubject");

async function clearPy3() {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    
    const py3 = await StaffSubject.findOne({ subjectCode: "CS7011" });
    
    if (!py3) {
      console.log("py3 subject not found");
      return;
    }
    
    console.log(`Clearing enrollments for CS7011 - py3 (${py3._id})`);
    
    const result = await Enrollment.deleteMany({ subjectId: py3._id });
    
    console.log(`✅ Deleted ${result.deletedCount} enrollments`);
    
    // Update student count
    await StaffSubject.findByIdAndUpdate(py3._id, { studentCount: 0 });
    
    console.log("✅ Now re-upload the py3 student list from the dashboard");
    
    await mongoose.connection.close();
  } catch (error) {
    console.error("Error:", error);
  }
}

clearPy3();
