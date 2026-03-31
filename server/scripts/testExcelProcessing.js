const XLSX = require("xlsx");
const fs = require("fs");

// Test Excel processing with sample data
function testExcelProcessing() {
  console.log("🧪 TESTING EXCEL PROCESSING");
  console.log("=".repeat(50));
  
  // Create sample Excel data that should be uploaded to DAV Section B
  const sampleData = [
    { "register_no": "3122235002001", "name": "Aashish B" },
    { "register_no": "3122235002002", "name": "Abhishek K" },
    { "register_no": "3122235002003", "name": "Aditya S" },
    { "register_no": "3122235002004", "name": "Ajith M" },
    { "register_no": "3122235002005", "name": "Akash S" },
    { "register_no": "3122235002006", "name": "Anand K" },
    { "register_no": "3122235002007", "name": "Aravind S" }
  ];
  
  console.log("📊 Original sample data:");
  sampleData.forEach((row, index) => {
    console.log(`   ${index + 1}. ${row.register_no} - ${row.name}`);
  });
  
  // Create a workbook and worksheet
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
  
  // Write to buffer (simulating file upload)
  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  
  console.log(`\n📄 Created Excel buffer: ${buffer.length} bytes`);
  
  // Now read it back (simulating the upload processing)
  const readWorkbook = XLSX.read(buffer);
  const readSheet = readWorkbook.Sheets[readWorkbook.SheetNames[0]];
  const readData = XLSX.utils.sheet_to_json(readSheet);
  
  console.log(`\n📋 Read back from Excel: ${readData.length} rows`);
  console.log("📋 Column headers:", Object.keys(readData[0] || {}));
  
  readData.forEach((row, index) => {
    console.log(`   ${index + 1}. ${row.register_no} - ${row.name}`);
  });
  
  // Test the same column name variations used in the upload route
  console.log(`\n🔍 TESTING COLUMN NAME VARIATIONS:`);
  readData.slice(0, 3).forEach((row, index) => {
    const regNo = (
      row.regNo || 
      row.RegNo || 
      row.regno || 
      row.REGNO || 
      row['Register No'] ||
      row['RegisterNo'] ||
      row['register_no'] ||
      row['Register_No'] ||
      row['REGISTER_NO'] ||
      row['Registration No'] ||
      row['Registration Number'] ||
      row['Reg No'] ||
      row['Reg.No'] ||
      row['Student ID'] ||
      row['StudentID'] ||
      row['Roll No'] ||
      row['RollNo']
    )?.toString().trim().replace(/'/g, '');

    const name = (
      row.name || 
      row.Name || 
      row.NAME ||
      row['Student Name'] ||
      row['StudentName'] ||
      row['Full Name'] ||
      row['FullName']
    )?.toString().trim();
    
    console.log(`   Row ${index + 1}: regNo="${regNo}", name="${name}"`);
  });
  
  console.log("\n✅ Excel processing test completed");
}

testExcelProcessing();