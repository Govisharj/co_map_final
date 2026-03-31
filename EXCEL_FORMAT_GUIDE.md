# 📊 Excel Upload Format Guide

## 🎯 Two Upload Methods

### Method 1: Comprehensive Upload (Recommended)
Upload all assessments in ONE Excel file with multiple columns.

### Method 2: Single Assessment Upload
Upload one assessment type at a time with simple format.

---

## 📋 Method 1: Comprehensive Format

### Excel Columns Required:

| Column Name | Description | Type | Required |
|-------------|-------------|------|----------|
| **S.No** | Serial number | Number | Optional |
| **CAT** | CAT number | Number | Optional |
| **Digital ID** | Digital ID | Text | Optional |
| **Register No** | Student registration number | Text | **Required** |
| **Name** | Student name | Text | Required |
| **A1, A2, A3, A4** | CAT 1 marks (4 columns) | Number | Optional |
| **B5, B6, B7** | CAT 2 marks (3 columns) | Number | Optional |
| **C8A, C8B** | SAT Part 1 | Number | Optional |
| **C9A, C9B** | SAT Part 2 | Number | Optional |
| **C10A, C10B** | SAT Part 3 | Number | Optional |
| **C11A, C11B** | SAT Part 4 | Number | Optional |
| **Attendance** | Attendance percentage | Number | Optional |

### Sample Data:

```
S.No | CAT | Digital ID | Register No      | Name           | A1 | A2 | A3 | A4 | B5  | B6 | B7  | C8A | C8B | C9A | C9B | C10A | C10B | C11A | C11B | Attendance
-----|-----|------------|------------------|----------------|----|----|----|----|-----|----|----|-----|-----|-----|-----|------|------|------|------|------------
1    | 1   | 2310461    | 3122235002054    | Jeya Sangavi   | 2  | 1  | 2  | 2  | 5   | 5  | 5  |     |     | 10  |     |      |      | 9    |      | 82
2    | 1   | 2310956    | 3122235002055    | Kamalesh S     | 2  | 2  | 2  | 2  | 5.5 | 5  | 5.5|     |     | 11  |     | 11   |      |      |      | 92
3    | 1   | 2310617    | 3122235002056    | Kamalika M     | 2  | 2  | 1  | 2  | 4.5 | 6  | 5  |     |     | 10.5|     | 10   |      |      |      | 86
```

### How It Works:

1. **CAT 1 Total** = A1 + A2 + A3 + A4
2. **CAT 2 Total** = B5 + B6 + B7
3. **SAT Total** = C8A + C8B + C9A + C9B + C10A + C10B + C11A + C11B
4. **Attendance** = Direct percentage value

The system automatically calculates totals and stores them separately!

---

## 📋 Method 2: Single Assessment Format

### For CAT1, CAT2, SAT, Assignment, EndSem:

| Column Name | Description | Required |
|-------------|-------------|----------|
| **Register No** or **regNo** | Student registration number | **Required** |
| **marks** or **Marks** | Marks obtained | **Required** |

### Sample:

```
Register No      | marks
-----------------|-------
3122235002054    | 45
3122235002055    | 38
3122235002056    | 42
```

### For Attendance:

| Column Name | Description | Required |
|-------------|-------------|----------|
| **Register No** or **regNo** | Student registration number | **Required** |
| **attendance** or **Attendance** | Attendance percentage (0-100) | **Required** |

### Sample:

```
Register No      | attendance
-----------------|------------
3122235002054    | 85.5
3122235002055    | 92.0
3122235002056    | 78.5
```

---

## 🚀 How to Upload

### Step 1: Prepare Your Excel File

1. Open Excel/Google Sheets
2. Add column headers in first row
3. Fill in student data
4. Save as `.xlsx`, `.xls`, or `.csv`

### Step 2: Upload via System

1. Login as Staff
2. Go to Staff Dashboard
3. Click on your subject card
4. Click "Upload Marks" button
5. Select upload type:
   - **Comprehensive**: For complete assessment file
   - **Single**: For one assessment at a time
6. Choose file
7. Click "Upload Marks"

---

## ⚠️ Important Notes

### Register Number Format:
- Can include quotes: `'3122235002054'` or `3122235002054`
- System automatically removes quotes
- Must match exactly with student database

### Empty Cells:
- Empty cells are treated as 0
- Partial data is allowed
- System will process available data

### Column Names:
- Case-insensitive: `Register No`, `register no`, `REGISTER NO` all work
- Flexible: `regNo`, `RegNo`, `regno`, `REGNO` all work
- For marks: `marks`, `Marks`, `marksObtained`, `score` all work

### File Size:
- Maximum recommended: 5MB
- Rows: Up to 1000 students per file
- Larger files may take longer to process

---

## 📊 Assessment Breakdown

### CAT 1 (Continuous Assessment Test 1)
- **Columns**: A1, A2, A3, A4
- **Max Marks**: 10 (total)
- **Components**: 4 parts

### CAT 2 (Continuous Assessment Test 2)
- **Columns**: B5, B6, B7
- **Max Marks**: 15 (total)
- **Components**: 3 parts

### SAT (Summative Assessment Test)
- **Columns**: C8A, C8B, C9A, C9B, C10A, C10B, C11A, C11B
- **Max Marks**: 50 (total)
- **Components**: 8 parts (4 questions, 2 parts each)

### Attendance
- **Column**: Attendance
- **Format**: Percentage (0-100)
- **Example**: 85.5 means 85.5%

---

## ✅ Upload Success Indicators

After upload, you'll see:
- ✅ Number of students processed
- ⚠️ Number of students skipped
- 📊 Total rows in file
- 📝 Reasons for any skipped entries

---

## 🔧 Troubleshooting

### "Student not found" Error:
- Student must be enrolled in the subject first
- Check register number matches exactly
- Upload student list before uploading marks

### "Missing registration number" Error:
- Ensure "Register No" column exists
- Check for empty cells in Register No column
- Verify column header spelling

### "All students skipped" Error:
- Students not enrolled in subject
- Wrong register number format
- Upload student list first

---

## 📝 Example Files

### Comprehensive Upload Example:
```excel
Register No      | Name        | A1 | A2 | A3 | A4 | B5 | B6 | B7 | Attendance
-----------------|-------------|----|----|----|----|----|----|----|-----------
3122235002054    | John Doe    | 2  | 2  | 2  | 2  | 5  | 5  | 5  | 85
3122235002055    | Jane Smith  | 2  | 1  | 2  | 2  | 4  | 5  | 4  | 90
```

### Single Upload Example (CAT1):
```excel
Register No      | marks
-----------------|-------
3122235002054    | 8
3122235002055    | 7
```

---

## 🎯 Best Practices

1. **Always upload student list first** before uploading marks
2. **Use comprehensive format** for efficiency (one upload for all assessments)
3. **Keep backup** of your Excel files
4. **Verify data** before uploading
5. **Check upload summary** after each upload
6. **Use consistent** register number format

---

## 📞 Need Help?

If you encounter issues:
1. Check server console for detailed errors
2. Verify Excel format matches guide
3. Ensure students are enrolled first
4. Check register numbers match exactly

---

**Last Updated**: February 2026  
**Version**: 2.1.0
