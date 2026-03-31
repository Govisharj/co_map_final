const mongoose = require("mongoose");
require("dotenv").config();

const Subject = require("../models/Subject");
const BaseSubject = require("../models/BaseSubject");
const StaffSubject = require("../models/StaffSubject");

async function migrateSubjects() {
  try {
    console.log("🔄 Starting migration to new subject structure...");

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    // Get all existing subjects
    const existingSubjects = await Subject.find().populate("enrolledBy");
    console.log(`📊 Found ${existingSubjects.length} existing subjects`);

    let baseSubjectsCreated = 0;
    let staffSubjectsCreated = 0;
    let errors = 0;

    for (const subject of existingSubjects) {
      try {
        // Check if this is an admin-created subject (isAdminCreated = true or enrolledBy is null)
        if (subject.isAdminCreated || !subject.enrolledBy) {
          // Create as BaseSubject
          const baseSubjectData = {
            department: subject.department,
            regulation: subject.regulation,
            academicYear: subject.academicYear,
            semester: subject.semester,
            yearLevel: subject.yearLevel,
            subjectCode: subject.subjectCode,
            subjectName: subject.subjectName,
            credits: subject.credits,
            subjectType: subject.subjectType,
            threshold: subject.threshold || 50,
            section: subject.section || "A",
            createdBy: subject.enrolledBy || null, // Will need to be updated manually if null
            isActive: true,
            createdAt: subject.createdAt,
            updatedAt: subject.updatedAt
          };

          // Check if already exists
          const existingBase = await BaseSubject.findOne({
            department: baseSubjectData.department,
            regulation: baseSubjectData.regulation,
            subjectCode: baseSubjectData.subjectCode,
            academicYear: baseSubjectData.academicYear,
            semester: baseSubjectData.semester,
            section: baseSubjectData.section
          });

          if (!existingBase) {
            await BaseSubject.create(baseSubjectData);
            baseSubjectsCreated++;
            console.log(`✅ Created BaseSubject: ${subject.subjectCode} - ${subject.subjectName}`);
          } else {
            console.log(`⏭️  BaseSubject already exists: ${subject.subjectCode}`);
          }

        } else {
          // This is a staff-enrolled subject
          // First, find or create the corresponding BaseSubject
          let baseSubject = await BaseSubject.findOne({
            department: subject.department,
            regulation: subject.regulation,
            subjectCode: subject.subjectCode,
            academicYear: subject.academicYear,
            semester: subject.semester,
            section: subject.section
          });

          // If base subject doesn't exist, create it
          if (!baseSubject) {
            baseSubject = await BaseSubject.create({
              department: subject.department,
              regulation: subject.regulation,
              academicYear: subject.academicYear,
              semester: subject.semester,
              yearLevel: subject.yearLevel,
              subjectCode: subject.subjectCode,
              subjectName: subject.subjectName,
              credits: subject.credits,
              subjectType: subject.subjectType,
              threshold: subject.threshold || 50,
              section: subject.section || "A",
              createdBy: subject.enrolledBy._id,
              isActive: true,
              createdAt: subject.createdAt,
              updatedAt: subject.updatedAt
            });
            baseSubjectsCreated++;
            console.log(`✅ Created BaseSubject from staff enrollment: ${subject.subjectCode}`);
          }

          // Now create StaffSubject
          const staffSubjectData = {
            baseSubject: baseSubject._id,
            staffId: subject.enrolledBy._id,
            staffName: subject.enrolledBy.name || subject.teacherName || "Staff",
            staffEmail: subject.enrolledBy.email,
            department: subject.department,
            regulation: subject.regulation,
            academicYear: subject.academicYear,
            semester: subject.semester,
            yearLevel: subject.yearLevel,
            subjectCode: subject.subjectCode,
            subjectName: subject.subjectName,
            credits: subject.credits,
            subjectType: subject.subjectType,
            threshold: subject.threshold || 50,
            section: subject.section || "A",
            className: subject.className || `${subject.yearLevel}th Year ${subject.department} ${subject.section}`,
            studentCount: 0,
            isActive: true,
            enrolledAt: subject.createdAt,
            updatedAt: subject.updatedAt
          };

          // Check if already exists
          const existingStaff = await StaffSubject.findOne({
            baseSubject: baseSubject._id,
            staffId: subject.enrolledBy._id
          });

          if (!existingStaff) {
            await StaffSubject.create(staffSubjectData);
            staffSubjectsCreated++;
            console.log(`✅ Created StaffSubject: ${subject.subjectCode} for ${subject.enrolledBy.name}`);
          } else {
            console.log(`⏭️  StaffSubject already exists: ${subject.subjectCode} for ${subject.enrolledBy.name}`);
          }
        }

      } catch (error) {
        console.error(`❌ Error migrating subject ${subject.subjectCode}:`, error.message);
        errors++;
      }
    }

    console.log("\n📊 Migration Summary:");
    console.log(`✅ BaseSubjects created: ${baseSubjectsCreated}`);
    console.log(`✅ StaffSubjects created: ${staffSubjectsCreated}`);
    console.log(`❌ Errors: ${errors}`);
    console.log("\n✅ Migration completed!");

    // Close connection
    await mongoose.connection.close();
    console.log("🔌 Database connection closed");

  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  }
}

// Run migration
migrateSubjects();
