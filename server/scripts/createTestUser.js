const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const Teacher = require("../models/teacher");

async function createTestUser() {
  try {
    console.log("🔍 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    // Create a test staff user with known password
    const testPassword = "test123";
    const hashedPassword = await bcrypt.hash(testPassword, 10);
    
    console.log("🔧 Creating test staff user...");
    
    // Check if test user already exists
    const existingUser = await Teacher.findOne({ email: "test.staff@ssn.edu.in" });
    if (existingUser) {
      console.log("⚠️ Test staff user already exists, updating password...");
      await Teacher.updateOne(
        { email: "test.staff@ssn.edu.in" },
        { password: hashedPassword }
      );
    } else {
      await Teacher.create({
        name: "Test Staff",
        email: "test.staff@ssn.edu.in",
        password: hashedPassword,
        role: "staff",
        department: "CSE",
        isActive: true
      });
    }
    
    console.log("✅ Test staff user created/updated:");
    console.log("   Email: test.staff@ssn.edu.in");
    console.log("   Password: test123");
    console.log("   Role: staff");
    console.log("   Department: CSE");

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

createTestUser();