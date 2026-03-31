const mongoose = require("mongoose");
const CATCOMapping = require("../models/CATCOMapping");
require("dotenv").config();

async function updateCATIndexes() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Drop all existing indexes except _id
    await CATCOMapping.collection.dropIndexes();
    console.log("🗑️ Dropped all existing indexes");

    // Clear all existing data to avoid conflicts
    const result = await CATCOMapping.deleteMany({});
    console.log(`🗑️ Deleted ${result.deletedCount} existing CAT CO mappings`);

    // Create the new index with catNumber
    await CATCOMapping.collection.createIndex({ 
      subjectId: 1,
      catNumber: 1,
      regulation: 1,
      academicYear: 1,
      section: 1
    }, { unique: true });
    console.log("✅ Created new compound index with catNumber");

    console.log("🎯 Database indexes updated successfully!");

  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

updateCATIndexes();