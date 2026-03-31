const mongoose = require("mongoose");
const CATCOMapping = require("../models/CATCOMapping");
require("dotenv").config();

async function cleanCATMappings() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    const result = await CATCOMapping.deleteMany({});
    console.log(`🗑️ Deleted ${result.deletedCount} CAT CO mappings`);

  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

cleanCATMappings();