const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const updatePasswords = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    const Teacher = mongoose.model("Teacher", new mongoose.Schema({
      email: String,
      password: String,
      role: String,
      name: String,
      department: String,
      employeeId: String
    }));

    // Update your existing admin user
    const existingAdmin = await Teacher.findOne({ email: "admin@gmail.com" });
    
    if (existingAdmin) {
      // Hash the password "123456"
      const hashedPassword = await bcrypt.hash("123456", 10);
      
      existingAdmin.password = hashedPassword;
      existingAdmin.name = existingAdmin.name || "Admin User";
      existingAdmin.department = existingAdmin.department || "Administration";
      
      await existingAdmin.save();
      
      console.log("✅ Updated existing admin user:");
      console.log("   Email: admin@gmail.com");
      console.log("   Password: 123456 (now hashed)");
    } else {
      console.log("❌ Admin user with email admin@gmail.com not found");
      console.log("Creating new admin user...");
      
      const hashedPassword = await bcrypt.hash("123456", 10);
      await Teacher.create({
        name: "Admin User",
        email: "admin@gmail.com",
        password: hashedPassword,
        role: "admin",
        department: "Administration"
      });
      
      console.log("✅ Created new admin user:");
      console.log("   Email: admin@gmail.com");
      console.log("   Password: 123456");
    }

    console.log("\n🎉 Password update completed!");
    console.log("\nYou can now login with:");
    console.log("   Email: admin@gmail.com");
    console.log("   Password: 123456");

    process.exit(0);

  } catch (error) {
    console.error("❌ Error updating passwords:", error);
    process.exit(1);
  }
};

updatePasswords();
