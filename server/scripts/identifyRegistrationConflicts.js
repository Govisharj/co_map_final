const mongoose = require("mongoose");
const Student = require("../models/Student");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function identifyRegistrationConflicts() {
  try {
    console.log("🔍 IDENTIFYING REGISTRATION NUMBER CONFLICTS");
    console.log("=".repeat(80));
    
    // Excel file data (what should be in DAV Section B)
    const excelStudents = [
      { regNo: "3122235002054", name: "Naveen K" },
      { regNo: "3122235002057", name: "Ganesh P" },
      { regNo: "3122235002058", name: "Lokesh R" },
      { regNo: "3122235002059", name: "Vijay S" },
      { regNo: "3122235002060", name: "Surya K" }
    ];
    
    console.log("📋 CHECKING CONFLICTS FOR KEY REGISTRATION NUMBERS:");
    
    for (const excelStudent of excelStudents) {
      console.log(`\n🔍 Registration Number: ${excelStudent.regNo}`);
      console.log(`   Excel File Name: ${excelStudent.name}`);
      
      // Find all students with this registration number
      const dbStudents = await Student.find({ regNo: excelStudent.regNo });
      
      if (dbStudents.length === 0) {
        console.log(`   ❌ No student found in database`);
      } else if (dbStudents.length === 1) {
        const dbStudent = dbStudents[0];
        console.log(`   ✅ Database Name: ${dbStudent.name}`);
        
        if (dbStudent.name !== excelStudent.name) {
          console.log(`   🚨 NAME CONFLICT: Excel="${excelStudent.name}" vs DB="${dbStudent.name}"`);
        } else {
          console.log(`   ✅ Names match`);
        }
      } else {
        console.log(`   🚨 MULTIPLE STUDENTS FOUND (${dbStudents.length}):`);
        dbStudents.forEach((student, index) => {
          console.log(`     ${index + 1}. ID: ${student._id}, Name: ${student.name}`);
        });
      }
    }
    
    // Check if there are students with same regNo but different names
    console.log("\n🔍 SEARCHING FOR ALL DUPLICATE REGISTRATION NUMBERS:");
    
    const duplicateRegNos = await Student.aggregate([
      {
        $group: {
          _id: "$regNo",
          count: { $sum: 1 },
          students: { $push: { id: "$_id", name: "$name" } }
        }
      },
      {
        $match: { count: { $gt: 1 } }
      }
    ]);
    
    if (duplicateRegNos.length === 0) {
      console.log("✅ No duplicate registration numbers found");
    } else {
      console.log(`❌ Found ${duplicateRegNos.length} duplicate registration numbers:`);
      duplicateRegNos.forEach(dup => {
        console.log(`\n   RegNo: ${dup._id} (${dup.count} students)`);
        dup.students.forEach((student, index) => {
          console.log(`     ${index + 1}. ${student.id} - ${student.name}`);
        });
      });
    }
    
    console.log("\n📊 ANALYSIS COMPLETE");
    
  } catch (error) {
    console.error("❌ Error identifying conflicts:", error);
  } finally {
    mongoose.connection.close();
  }
}

identifyRegistrationConflicts();