# Sample Student Upload Template

## Excel File Format

Create an Excel file (.xlsx or .xls) with the following column headers in the first row:

### Required Columns
1. **regNo** - Student Registration Number (Unique identifier)
2. **name** - Student Full Name

### Optional Columns
3. **department** - Department Name (e.g., Computer Science, ECE)
4. **regulation** - Regulation Code (e.g., R2021, R2023)
5. **yearLevel** - Year Level (1, 2, 3, or 4)
6. **email** - Student Email Address
7. **phone** - Phone Number

## Sample Data

| regNo | name | department | regulation | yearLevel | email | phone |
|-------|------|------------|------------|-----------|-------|-------|
| 2021001 | John Doe | Computer Science | R2021 | 3 | john.doe@student.edu | 9876543210 |
| 2021002 | Jane Smith | Computer Science | R2021 | 3 | jane.smith@student.edu | 9876543211 |
| 2021003 | Bob Johnson | Computer Science | R2021 | 3 | bob.johnson@student.edu | 9876543212 |
| 2021004 | Alice Williams | Computer Science | R2021 | 3 | alice.williams@student.edu | 9876543213 |
| 2021005 | Charlie Brown | Computer Science | R2021 | 3 | charlie.brown@student.edu | 9876543214 |

## Instructions

1. **Create Excel File**
   - Open Microsoft Excel, Google Sheets, or any spreadsheet software
   - Create a new workbook

2. **Add Headers**
   - In the first row, add the column headers exactly as shown above
   - At minimum, include: regNo, name

3. **Add Student Data**
   - Start from row 2
   - Fill in student information
   - Ensure regNo is unique for each student

4. **Save File**
   - Save as .xlsx or .xls format
   - Name it appropriately (e.g., CS101_Students_2024.xlsx)

5. **Upload**
   - Go to the Upload Students page
   - Select your Excel file
   - Click "Upload Students"

## Important Notes

- ✅ First row MUST contain column headers
- ✅ regNo and name are REQUIRED fields
- ✅ regNo must be unique across all students
- ✅ If a student with the same regNo already exists, their information will be updated
- ✅ Duplicate enrollments in the same subject are automatically prevented
- ✅ Empty rows will be skipped
- ✅ The system will report how many students were enrolled and how many were skipped

## Example Files

### Minimal Template (Required fields only)

| regNo | name |
|-------|------|
| 2021001 | John Doe |
| 2021002 | Jane Smith |
| 2021003 | Bob Johnson |

### Complete Template (All fields)

| regNo | name | department | regulation | yearLevel | email | phone |
|-------|------|------------|------------|-----------|-------|-------|
| 2021001 | John Doe | Computer Science | R2021 | 3 | john.doe@student.edu | 9876543210 |
| 2021002 | Jane Smith | Computer Science | R2021 | 3 | jane.smith@student.edu | 9876543211 |

## Common Errors

### "No file uploaded"
- Make sure you selected a file before clicking Upload

### "Upload failed"
- Check that your Excel file has the correct format
- Ensure regNo and name columns exist
- Verify the file is not corrupted

### Students Skipped
- Students may be skipped if:
  - They are already enrolled in this subject
  - Required fields (regNo or name) are missing
  - The row is empty

## Tips

- Use consistent formatting for regNo (e.g., all 7 digits)
- Include department and regulation for better organization
- Keep email addresses in proper format
- Phone numbers can be with or without country code
- You can upload multiple times - duplicate enrollments are prevented
