const mongoose = require("mongoose");
require("dotenv").config();

const fixIndexes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    const db = mongoose.connection.db;
    
    // Drop old indexes on subjects collection
    try {
      const collection = db.collection("subjects");
      const indexes = await collection.indexes();
      
      console.log("📋 Current indexes:", indexes.map(i => i.name));
      
      // Drop all indexes except _id
      for (const index of indexes) {
        if (index.name !== "_id_") {
          await collection.dropIndex(index.name);
          console.log(`✅ Dropped index: ${index.name}`);
        }
      }
      
      console.log("✅ All old indexes dropped");
      
      // The new index will be created automatically when the model is used
      console.log("✅ New indexes will be created automatically");
      
    } catch (error) {
      console.log("ℹ️  No indexes to drop or error:", error.message);
    }

    console.log("\n🎉 Index fix completed!");
    console.log("Please restart your server now.");

    process.exit(0);

  } catch (error) {
    console.error("❌ Error fixing indexes:", error);
    process.exit(1);
  }
};

fixIndexes();
