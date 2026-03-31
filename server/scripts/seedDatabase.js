const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const Teacher = require("../models/teacher");
const Regulation = require("../models/Regulation");

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    // Create Department-wise Admin Users (HODs)
    const departments = [
      { name: "Computer Science and Engineering", code: "CSE" },
      { name: "Electronics and Communication Engineering", code: "ECE" },
      { name: "Electrical and Electronics Engineering", code: "EEE" },
      { name: "Mechanical Engineering", code: "MECH" },
      { name: "Civil Engineering", code: "CIVIL" }
    ];

    for (const dept of departments) {
      const adminEmail = `hod.${dept.code.toLowerCase()}@ssn.edu.in`;
      const adminExists = await Teacher.findOne({ email: adminEmail });
      
      if (!adminExists) {
        const hashedPassword = await bcrypt.hash("admin123", 10);
        await Teacher.create({
          name: `HOD - ${dept.name}`,
          email: adminEmail,
          password: hashedPassword,
          role: "admin",
          department: dept.code,
          employeeId: `HOD${dept.code}`
        });
        console.log(`✅ Created admin for ${dept.code}`);
        console.log(`   Email: ${adminEmail}`);
        console.log(`   Password: admin123`);
      } else {
        console.log(`ℹ️  Admin for ${dept.code} already exists`);
      }
    }

    // Create Sample Staff Users
    const staffUsers = [
      { name: "Dr. Rajesh Kumar", dept: "CSE", empId: "EMP001" },
      { name: "Dr. Priya Sharma", dept: "CSE", empId: "EMP002" },
      { name: "Dr. Arun Prakash", dept: "ECE", empId: "EMP003" }
    ];

    for (const staff of staffUsers) {
      const staffEmail = `${staff.empId.toLowerCase()}@ssn.edu.in`;
      const staffExists = await Teacher.findOne({ email: staffEmail });
      
      if (!staffExists) {
        const hashedPassword = await bcrypt.hash("staff123", 10);
        await Teacher.create({
          name: staff.name,
          email: staffEmail,
          password: hashedPassword,
          role: "staff",
          department: staff.dept,
          employeeId: staff.empId
        });
        console.log(`✅ Created staff: ${staff.name}`);
        console.log(`   Email: ${staffEmail}`);
        console.log(`   Password: staff123`);
      } else {
        console.log(`ℹ️  Staff ${staff.name} already exists`);
      }
    }

    // Create Sample Regulations
    const regulations = [
      {
        code: "R2021",
        name: "Regulation 2021",
        startYear: 2021,
        endYear: 2025,
        department: "CSE",
        description: "Curriculum regulation effective from 2021",
        isActive: true
      },
      {
        code: "R2023",
        name: "Regulation 2023",
        startYear: 2023,
        endYear: null,
        department: "CSE",
        description: "Latest curriculum regulation",
        isActive: true
      },
      {
        code: "R2021-ECE",
        name: "Regulation 2021 - ECE",
        startYear: 2021,
        endYear: 2025,
        department: "ECE",
        description: "ECE curriculum regulation",
        isActive: true
      }
    ];

    for (const reg of regulations) {
      const exists = await Regulation.findOne({ code: reg.code });
      if (!exists) {
        await Regulation.create(reg);
        console.log(`✅ Created regulation: ${reg.code}`);
      } else {
        console.log(`ℹ️  Regulation ${reg.code} already exists`);
      }
    }

    console.log("\n🎉 Database seeding completed successfully!");
    console.log("\n📝 Login Credentials:");
    console.log("\n🔹 Department Admins (HODs):");
    console.log("   CSE HOD: hod.cse@ssn.edu.in / admin123");
    console.log("   ECE HOD: hod.ece@ssn.edu.in / admin123");
    console.log("   EEE HOD: hod.eee@ssn.edu.in / admin123");
    console.log("   MECH HOD: hod.mech@ssn.edu.in / admin123");
    console.log("   CIVIL HOD: hod.civil@ssn.edu.in / admin123");
    console.log("\n🔹 Staff Members:");
    console.log("   Dr. Rajesh Kumar: emp001@ssn.edu.in / staff123");
    console.log("   Dr. Priya Sharma: emp002@ssn.edu.in / staff123");
    console.log("   Dr. Arun Prakash: emp003@ssn.edu.in / staff123");

    process.exit(0);

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
