const mongoose = require("mongoose");
require("dotenv").config({ path: "../.env" });

async function updateIndexes() {
  try {
    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    const db = mongoose.connection.db;
    const collection = db.collection("staffsubjects");

    console.log("📋 Current indexes:");
    const currentIndexes = await collection.indexes();
    currentIndexes.forEach(index => {
      console.log(`   - ${index.name}:`, JSON.stringify(index.key));
    });

    console.log("\n🔄 Dropping old unique index (baseSubject + staffId)...");
    try {
      await collection.dropIndex("baseSubject_1_staffId_1");
      console.log("✅ Old index dropped successfully");
    } catch (error) {
      if (error.code === 27) {
        console.log("⚠️  Index doesn't exist (already dropped or never created)");
      } else {
        throw error;
      }
    }

    console.log("\n🔄 Creating new unique index (baseSubject + staffId + section)...");
    await collection.createIndex(
      { baseSubject: 1, staffId: 1, section: 1 },
      { unique: true, name: "baseSubject_1_staffId_1_section_1" }
    );
    console.log("✅ New index created successfully");

    console.log("\n📋 Updated indexes:");
    const updatedIndexes = await collection.indexes();
    updatedIndexes.forEach(index => {
      console.log(`   - ${index.name}:`, JSON.stringify(index.key));
    });

    console.log("\n" + "=".repeat(60));
    console.log("✅ Index update completed successfully!");
    console.log("=".repeat(60));

    process.exit(0);
  } catch (error) {
    console.error("❌ Error updating indexes:", error);
    process.exit(1);
  }
}

updateIndexes();
