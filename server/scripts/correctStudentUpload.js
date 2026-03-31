const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function correctStudentUpload() {
  try {
    console.log("🔧 CORRECTING STUDENT UPLOAD FOR DAV SECTION B");
    console.log("=".repeat(80));
    
    // Find DAV Section B
    const davSectionB = await StaffSubject.findOne({
      subjectCode: "CS2401",
      subjectName: "DAV",
      section: "B",
      staffName: "Seetha"
    });
    
    if (!davSectionB) {
      console.log("❌ DAV Section B not found");
      return;
    }
    
    console.log(`📚 DAV Section B ID: ${davSectionB._id}`);
    
    // The CORRECT student list from the Excel file
    const correctStudents = [
      { regNo: "3122235002001", name: "Aashish B" },
      { regNo: "3122235002002", name: "Abhishek K" },
      { regNo: "3122235002003", name: "Aditya S" },
      { regNo: "3122235002004", name: "Ajith M" },
      { regNo: "3122235002005", name: "Akash S" },
      { regNo: "3122235002006", name: "Anand K" },
      { regNo: "3122235002007", name: "Aravind S" },
      { regNo: "3122235002008", name: "Aravinth S" },
      { regNo: "3122235002009", name: "Arjun P" },
      { regNo: "3122235002010", name: "Ashwin S" },
      { regNo: "3122235002011", name: "Balaji M" },
      { regNo: "3122235002012", name: "Bharath S" },
      { regNo: "3122235002013", name: "Chandru M" },
      { regNo: "3122235002100", name: "Darshan M" },
      { regNo: "3122235002067", name: "Deepak K" },
      { regNo: "3122235002053", name: "Dinesh R" },
      { regNo: "3122235002057", name: "Ganesh P" },
      { regNo: "3122235002079", name: "Gokul K" },
      { regNo: "3122235002064", name: "Hari P" },
      { regNo: "3122235002043", name: "Harsha V" },
      { regNo: "3122235002081", name: "Harshini S" },
      { regNo: "3122235002048", name: "Karthik M" },
      { regNo: "3122235002065", name: "Kiran R" },
      { regNo: "3122235002095", name: "Koushik K" },
      { regNo: "3122235002089", name: "Krishna R" },
      { regNo: "3122235002058", name: "Lokesh R" },
      { regNo: "3122235002094", name: "Mahesh S" },
      { regNo: "3122235002052", name: "Manoj B" },
      { regNo: "3122235002097", name: "Mithun R" },
      { regNo: "3122235002068", name: "Mohan R" },
      { regNo: "3122235002054", name: "Naveen K" },
      { regNo: "3122235002088", name: "Nikhil M" },
      { regNo: "3122235002071", name: "Nithish K" },
      { regNo: "3122235002090", name: "Pavan S" },
      { regNo: "3122235002075", name: "Prakash K" },
      { regNo: "3122235002051", name: "Praveen L" },
      { regNo: "3122235002084", name: "Raghav M" },
      { regNo: "3122235002072", name: "Rajesh M" },
      { regNo: "3122235002061", name: "Ramesh T" },
      { regNo: "3122235002093", name: "Ritvik R" },
      { regNo: "3122235002049", name: "Rohit N" },
      { regNo: "3122235002101", name: "Rohith R" },
      { regNo: "3122235002045", name: "Sanjay K" },
      { regNo: "3122235002098", name: "Santhosh S" },
      { regNo: "3122235002080", name: "Saravanan M" },
      { regNo: "3122235002062", name: "Sathish L" },
      { regNo: "3122235002069", name: "Senthil T" },
      { regNo: "3122235002077", name: "Shankar R" },
      { regNo: "3122235002073", name: "Sivakumar R" },
      { regNo: "3122235002092", name: "Sriram M" },
      { regNo: "3122235002099", name: "Suman K" },
      { regNo: "3122235002050", name: "Suresh T" },
      { regNo: "3122235002060", name: "Surya K" },
      { regNo: "3122235002085", name: "Tejas R" },
      { regNo: "3122235002087", name: "Varun K" },
      { regNo: "3122235002047", name: "Vignesh S" },
      { regNo: "3122235002059", name: "Vijay S" },
      { regNo: "3122235002066", name: "Vimal S" },
      { regNo: "3122235002076", name: "Vinoth M" },
      { regNo: "3122235002074", name: "Yogesh S" }
    ];
    
    console.log(`📊 Processing ${correctStudents.length} correct students from Excel file`);
    
    let enrolled = 0;
    let skipped = 0;
    
    for (const studentData of correctStudents) {
      console.log(`\n🔍 Processing: ${studentData.regNo} - ${studentData.name}`);
      
      // Find or create student
      let student = await Student.findOne({ regNo: studentData.regNo });
      
      if (!student) {
        student = await Student.create({
          regNo: studentData.regNo,
          name: studentData.name,
          department: davSectionB.department,
          regulation: davSectionB.regulation,
          yearLevel: davSectionB.yearLevel
        });
        console.log(`   ✅ Created new student: ${student._id}`);
      } else {
        console.log(`   ✅ Found existing student: ${student._id}`);
      }
      
      // Check if already enrolled in DAV Section B
      const existingEnrollment = await Enrollment.findOne({
        subjectId: davSectionB._id,
        studentId: student._id
      });
      
      if (!existingEnrollment) {
        const newEnrollment = await Enrollment.create({
          subjectId: davSectionB._id,
          studentId: student._id,
          enrolledBy: davSectionB.staffId
        });
        enrolled++;
        console.log(`   ✅ NEW ENROLLMENT CREATED: ${newEnrollment._id}`);
      } else {
        skipped++;
        console.log(`   ⚠️  SKIPPED - Already enrolled`);
      }
    }
    
    // Update student count
    const totalEnrolled = await Enrollment.countDocuments({ subjectId: davSectionB._id });
    await StaffSubject.findByIdAndUpdate(davSectionB._id, {
      studentCount: totalEnrolled,
      updatedAt: Date.now()
    });
    
    console.log(`\n📈 CORRECTION RESULTS:`);
    console.log(`   ✅ Enrolled: ${enrolled}`);
    console.log(`   ⚠️  Skipped: ${skipped}`);
    console.log(`   📊 Total enrolled: ${totalEnrolled}`);
    
    // Verify the correction
    const finalEnrollments = await Enrollment.find({ subjectId: davSectionB._id })
      .populate("studentId")
      .sort({ "studentId.regNo": 1 });
    
    console.log(`\n🔍 VERIFICATION - DAV Section B now has ${finalEnrollments.length} students:`);
    console.log(`First 5 students:`);
    finalEnrollments.slice(0, 5).forEach((enrollment, index) => {
      console.log(`   ${index + 1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
    });
    
    console.log(`Last 5 students:`);
    finalEnrollments.slice(-5).forEach((enrollment, index) => {
      const actualIndex = finalEnrollments.length - 5 + index + 1;
      console.log(`   ${actualIndex}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
    });
    
    // Check if the problematic students are gone
    const problematicRegNos = [
      "3122235002054", "3122235002055", "3122235002056", "3122235002057",
      "3122235002058", "3122235002059", "3122235002060"
    ];
    
    let problematicFound = 0;
    for (const regNo of problematicRegNos) {
      const found = finalEnrollments.find(e => e.studentId.regNo === regNo);
      if (found && found.studentId.name.includes("Jeya Sangavi") || found.studentId.name.includes("Kamalesh") || found.studentId.name.includes("Kamalika")) {
        problematicFound++;
        console.log(`❌ PROBLEMATIC STUDENT STILL FOUND: ${regNo} - ${found.studentId.name}`);
      }
    }
    
    if (problematicFound === 0) {
      console.log(`\n✅ SUCCESS: All problematic students removed, correct students enrolled`);
    } else {
      console.log(`\n⚠️  WARNING: ${problematicFound} problematic students still found`);
    }
    
  } catch (error) {
    console.error("❌ Error correcting student upload:", error);
  } finally {
    mongoose.connection.close();
  }
}

correctStudentUpload();