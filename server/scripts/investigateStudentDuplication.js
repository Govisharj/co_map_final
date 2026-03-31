const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function investigateStudentDuplication() {
  try {
    console.log("🔍 INVESTIGATING STUDENT DUPLICATION BUG");
    console.log("=".repeat(80));
    
    // Get Database Section A details
    const dbSectionA = await StaffSubject.findById("69afb451d6250f8c68fa3b00");
    console.log(`📚 Database Section A: ${dbSectionA.subjectCode} - ${dbSectionA.subjectName} (Section ${dbSectionA.section})`);
    
    // Get enrollments for Database Section A
    const dbEnrollments = await Enrollment.find({ subjectId: "69afb451d6250f8c68fa3b00" })
      .populate("studentId")
      .sort({ "studentId.regNo": 1 });
    
    console.log(`\n👥 Database Section A has ${dbEnrollments.length} students:`);
    console.log("First 10 students:");
    dbEnrollments.slice(0, 10).forEach((enrollment, index) => {
      console.log(`   ${index + 1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
    });
    
    console.log("Last 10 students:");
    dbEnrollments.slice(-10).forEach((enrollment, index) => {
      const actualIndex = dbEnrollments.length - 10 + index + 1;
      console.log(`   ${actualIndex}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
    });
    
    // Check all other subjects for Seetha
    const seethaSubjects = await StaffSubject.find({ 
      staffName: "Seetha",
      _id: { $ne: "69afb451d6250f8c68fa3b00" } // Exclude Database Section A
    });
    
    console.log(`\n🔍 Checking ${seethaSubjects.length} other subjects for duplication:`);
    
    for (const subject of seethaSubjects) {
      const enrollments = await Enrollment.find({ subjectId: subject._id })
        .populate("studentId")
        .sort({ "studentId.regNo": 1 });
      
      if (enrollments.length > 0) {
        console.log(`\n📚 ${subject.subjectCode} - ${subject.subjectName} (Section ${subject.section}):`);
        console.log(`   - Total students: ${enrollments.length}`);
        
        // Check if first 7 students match Database Section A
        const first7Students = enrollments.slice(0, 7);
        const dbFirst7Students = dbEnrollments.slice(0, 7);
        
        let duplicateCount = 0;
        first7Students.forEach((enrollment, index) => {
          if (index < dbFirst7Students.length && 
              enrollment.studentId.regNo === dbFirst7Students[index].studentId.regNo) {
            duplicateCount++;
          }
        });
        
        if (duplicateCount > 0) {
          console.log(`   ❌ DUPLICATE FOUND: ${duplicateCount}/7 students match Database Section A`);
          console.log(`   First 7 students:`);
          first7Students.forEach((enrollment, index) => {
            const isDuplicate = index < dbFirst7Students.length && 
                               enrollment.studentId.regNo === dbFirst7Students[index].studentId.regNo;
            console.log(`     ${index + 1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name} ${isDuplicate ? '❌ DUPLICATE' : '✅ UNIQUE'}`);
          });
        } else {
          console.log(`   ✅ No duplicates found`);
          console.log(`   First 3 students:`);
          enrollments.slice(0, 3).forEach((enrollment, index) => {
            console.log(`     ${index + 1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
          });
        }
      } else {
        console.log(`\n📚 ${subject.subjectCode} - ${subject.subjectName} (Section ${subject.section}): 0 students`);
      }
    }
    
    // Check for students that exist in multiple subjects
    console.log(`\n🔍 CHECKING FOR CROSS-SUBJECT DUPLICATES:`);
    const allEnrollments = await Enrollment.find({})
      .populate("studentId")
      .populate("subjectId");
    
    const studentSubjectMap = {};
    
    for (const enrollment of allEnrollments) {
      if (enrollment.subjectId && enrollment.subjectId.staffName === "Seetha") {
        const studentId = enrollment.studentId._id.toString();
        const regNo = enrollment.studentId.regNo;
        
        if (!studentSubjectMap[studentId]) {
          studentSubjectMap[studentId] = {
            regNo: regNo,
            name: enrollment.studentId.name,
            subjects: []
          };
        }
        
        studentSubjectMap[studentId].subjects.push({
          subjectCode: enrollment.subjectId.subjectCode,
          section: enrollment.subjectId.section,
          subjectId: enrollment.subjectId._id
        });
      }
    }
    
    // Find students enrolled in multiple subjects
    const duplicateStudents = Object.values(studentSubjectMap).filter(student => student.subjects.length > 1);
    
    if (duplicateStudents.length > 0) {
      console.log(`❌ Found ${duplicateStudents.length} students enrolled in multiple subjects:`);
      duplicateStudents.slice(0, 10).forEach(student => {
        console.log(`   - ${student.regNo} (${student.name}) in: ${student.subjects.map(s => `${s.subjectCode}-${s.section}`).join(', ')}`);
      });
    } else {
      console.log(`✅ No students found in multiple subjects`);
    }
    
  } catch (error) {
    console.error("❌ Error investigating:", error);
  } finally {
    mongoose.connection.close();
  }
}

investigateStudentDuplication();