# 📊 EndSem Marks Excel Format Guide

## Required Column Names

Your Excel file must have these **exact** column names:

### Student Information
- `Register No` - Student registration number (e.g., 2023CSE001)
- `Name` - Student full name

### Part A Questions (2 marks each)
- `A1` - Question 1 marks (0-2)
- `A2` - Question 2 marks (0-2)
- `A3` - Question 3 marks (0-2)
- `A4` - Question 4 marks (0-2)
- `A5` - Question 5 marks (0-2)

### Part B Questions (6 marks each)
- `B6` - Question 6 marks (0-6)
- `B7` - Question 7 marks (0-6)
- `B8` - Question 8 marks (0-6)
- `B9` - Question 9 marks (0-6)
- `B10` - Question 10 marks (0-6)

### Part C Questions (12 marks each - Either/Or)
- `C11A` - Question 11 Option A marks (0-12)
- `C11B` - Question 11 Option B marks (0-12)
- `C12A` - Question 12 Option A marks (0-12)
- `C12B` - Question 12 Option B marks (0-12)
- `C13A` - Question 13 Option A marks (0-12)
- `C13B` - Question 13 Option B marks (0-12)
- `C14A` - Question 14 Option A marks (0-12)
- `C14B` - Question 14 Option B marks (0-12)
- `C15A` - Question 15 Option A marks (0-12)
- `C15B` - Question 15 Option B marks (0-12)
- `C16A` - Question 16 Option A marks (0-12)
- `C16B` - Question 16 Option B marks (0-12)
- `C17A` - Question 17 Option A marks (0-12)
- `C17B` - Question 17 Option B marks (0-12)
- `C18A` - Question 18 Option A marks (0-12)
- `C18B` - Question 18 Option B marks (0-12)
- `C19A` - Question 19 Option A marks (0-12)
- `C19B` - Question 19 Option B marks (0-12)
- `C20A` - Question 20 Option A marks (0-12)
- `C20B` - Question 20 Option B marks (0-12)

## Sample Excel Format

| Register No | Name | A1 | A2 | A3 | A4 | A5 | B6 | B7 | B8 | B9 | B10 | C11A | C11B | C12A | C12B | ... | C20A | C20B |
|-------------|------|----|----|----|----|----|----|----|----|----|----|------|------|------|------|-----|------|------|
| 2023CSE001 | John Doe | 2 | 1 | 2 | 1 | 2 | 5 | 4 | 6 | 3 | 5 | 10 | 0 | 0 | 8 | ... | 9 | 0 |
| 2023CSE002 | Jane Smith | 1 | 2 | 1 | 2 | 1 | 4 | 5 | 4 | 6 | 4 | 0 | 11 | 7 | 0 | ... | 0 | 10 |

## Important Notes

### For Absent Students
- Use `-1` for all question marks
- System will automatically mark as absent

### For Either/Or Questions (Part C)
- Student answers either A or B option, not both
- Put marks in the answered option column
- Put `0` in the non-answered option column
- Example: If student answered C11A, put marks in C11A and `0` in C11B

### Total Marks Calculation
- **Part A**: 5 questions × 2 marks = 10 marks
- **Part B**: 5 questions × 6 marks = 30 marks  
- **Part C**: 10 questions × 12 marks = 120 marks (but student answers only 5)
- **Maximum Total**: 10 + 30 + 60 = 100 marks

## Common Errors

❌ **Wrong column names** - Use exact names as shown above  
❌ **Missing Register No or Name** - Both are required  
❌ **Student not enrolled** - Upload students first via "Upload Students"  
❌ **Invalid marks** - Use numbers only, no text  
❌ **Missing CO mapping** - Create CO mapping first before uploading marks

## Steps to Upload

1. **Create CO Mapping** - Map questions to Course Outcomes first
2. **Upload Students** - Ensure all students are enrolled in the subject
3. **Prepare Excel** - Use the exact column format above
4. **Upload Marks** - Select your Excel file and upload
5. **Verify** - Check the upload summary for any errors

## Need Help?

If you're getting "0 students processed, X students skipped":
1. Check your column names match exactly
2. Verify students are enrolled via "Upload Students" first
3. Ensure Register No format matches your student database
4. Check for any special characters or formatting issues
