const mongoose = require("mongoose");
require("dotenv").config();

const Teacher = require("../models/teacher");

async function checkUsers() {
  try {
    console.log("🔍 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    console.log("\n🔍 Checking all users in database...");
    const users = await Teacher.find({});
    console.log(`Found ${users.length} users:`);
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name} (${user.email})`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Department: ${user.department}`);
      console.log(`   Active: ${user.isActive !== false ? 'Yes' : 'No'}`);
      console.log(`   Password: ${user.password.substring(0, 20)}...`);
      console.log(`   ID: ${user._id}`);
    });

    // Check specifically for admin users
    console.log("\n🔍 Admin users:");
    const admins = await Teacher.find({ role: "admin" });
    console.log(`Found ${admins.length} admin users:`);
    admins.forEach(admin => {
      console.log(`- ${admin.email} (${admin.name})`);
    });

    // Check specifically for staff users
    console.log("\n🔍 Staff users:");
    const staff = await Teacher.find({ role: "staff" });
    console.log(`Found ${staff.length} staff users:`);
    staff.forEach(s => {
      console.log(`- ${s.email} (${s.name})`);
    });

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

checkUsers();