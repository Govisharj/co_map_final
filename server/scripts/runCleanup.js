const { execSync } = require('child_process');
const path = require('path');

console.log("🧹 Student and Marks Database Cleanup Tool");
console.log("==========================================\n");

console.log("Available cleanup options:");
console.log("1. Clear ALL students and marks data");
console.log("2. Clear data by department");
console.log("3. Clear data by regulation");
console.log("4. Clear data by year level");
console.log("5. Clear data by section\n");

const args = process.argv.slice(2);

if (args.length === 0) {
  console.log("Usage examples:");
  console.log("  node runCleanup.js all                    # Clear all data");
  console.log("  node runCleanup.js department CSE         # Clear CSE department");
  console.log("  node runCleanup.js regulation R2021       # Clear R2021 regulation");
  console.log("  node runCleanup.js year 3                 # Clear year 3 students");
  console.log("  node runCleanup.js section A              # Clear section A");
  process.exit(0);
}

const cleanupType = args[0];
const filterValue = args[1];

try {
  if (cleanupType === 'all') {
    console.log("🚀 Running complete cleanup...");
    execSync('node clearStudentsAndMarks.js', { 
      cwd: __dirname, 
      stdio: 'inherit' 
    });
  } else {
    let filterFlag;
    switch (cleanupType) {
      case 'department':
        filterFlag = '--department';
        break;
      case 'regulation':
        filterFlag = '--regulation';
        break;
      case 'year':
        filterFlag = '--year';
        break;
      case 'section':
        filterFlag = '--section';
        break;
      default:
        console.log("❌ Invalid cleanup type. Use: all, department, regulation, year, or section");
        process.exit(1);
    }

    if (!filterValue) {
      console.log(`❌ Please provide a value for ${cleanupType}`);
      process.exit(1);
    }

    console.log(`🚀 Running selective cleanup for ${cleanupType}: ${filterValue}...`);
    execSync(`node clearStudentsAndMarksSelective.js ${filterFlag} "${filterValue}"`, { 
      cwd: __dirname, 
      stdio: 'inherit' 
    });
  }
} catch (error) {
  console.error("❌ Cleanup failed:", error.message);
  process.exit(1);
}