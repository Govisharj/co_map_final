const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const Teacher = require("../models/teacher");

async function hashPlainTextPasswords() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    // Find all teachers
    const teachers = await Teacher.find({});
    console.log(`Found ${teachers.length} teachers in database`);

    let updatedCount = 0;

    for (const teacher of teachers) {
      // Check if password is already hashed (bcrypt hashes start with $2a$, $2b$, or $2y$)
      const isHashed = /^\$2[aby]\$/.test(teacher.password);

      if (!isHashed) {
        console.log(`\n🔄 Hashing password for: ${teacher.email}`);
        console.log(`   Current password (plain text): ${teacher.password}`);
        
        // Hash the plain text password
        const hashedPassword = await bcrypt.hash(teacher.password, 10);
        
        // Update the teacher record
        teacher.password = hashedPassword;
        await teacher.save();
        
        console.log(`   ✅ Password hashed successfully`);
        updatedCount++;
      } else {
        console.log(`✓ Password already hashed for: ${teacher.email}`);
      }
    }

    console.log(`\n✅ Complete! Updated ${updatedCount} passwords.`);
    console.log(`📊 Summary:`);
    console.log(`   - Total teachers: ${teachers.length}`);
    console.log(`   - Passwords hashed: ${updatedCount}`);
    console.log(`   - Already hashed: ${teachers.length - updatedCount}`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

hashPlainTextPasswords();
