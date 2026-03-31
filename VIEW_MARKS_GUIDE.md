# 📊 View Marks Feature Guide

## ✨ New Feature: View Uploaded Marks

Now you can view all uploaded assessment marks in a comprehensive table!

---

## 🎯 How to View Marks

### Step 1: Go to Staff Dashboard
- Login as Staff
- You'll see your enrolled subjects

### Step 2: Click "View Marks" Button
- Each subject card has 3 buttons:
  - **Upload Students** - Upload student list
  - **Upload Marks** - Upload assessment marks
  - **View Marks** ← Click this (Green button)

### Step 3: View the Marks Table
You'll see a comprehensive table with:
- Student Register Number
- Student Name
- CAT 1 marks
- CAT 2 marks
- SAT marks
- Assignment marks
- Attendance percentage
- End Semester marks
- **Total marks**

---

## 📋 Features

### 1. **Filter by Assessment Type**
- Select from dropdown:
  - All Assessments (default)
  - CAT 1 only
  - CAT 2 only
  - SAT only
  - Assignment only
  - Attendance only
  - End Semester only

### 2. **Export to Excel**
- Click "📥 Export to Excel" button
- Downloads CSV file with all marks
- File name: `{SubjectCode}_marks.csv`
- Can be opened in Excel/Google Sheets

### 3. **Summary Cards**
- Total Students enrolled
- Threshold percentage
- Assessment upload status

### 4. **Automatic Calculations**
- Total marks calculated automatically
- Combines all assessments (except attendance)

---

## 📊 Table Columns

| Column | Description |
|--------|-------------|
| S.No | Serial number |
| Register No | Student registration number |
| Name | Student name |
| CAT 1 | Continuous Assessment Test 1 marks |
| CAT 2 | Continuous Assessment Test 2 marks |
| SAT | Summative Assessment Test marks |
| Assignment | Assignment marks |
| Attendance % | Attendance percentage |
| End Sem | End semester exam marks |
| Total | Sum of all marks (excluding attendance) |

---

## 🔄 Workflow

```
Staff Dashboard
    ↓
Click Subject Card
    ↓
Click "View Marks" (Green Button)
    ↓
View Marks Table
    ↓
Options:
├─ Filter by assessment type
├─ Export to Excel
└─ View summary
```

---

## 💡 Use Cases

### 1. **Check Uploaded Marks**
- Verify marks were uploaded correctly
- See which assessments are complete
- Identify missing marks

### 2. **Track Student Performance**
- View individual student marks
- See total marks
- Check attendance

### 3. **Generate Reports**
- Export to Excel
- Share with HOD/Admin
- Create custom reports

### 4. **Identify Issues**
- Find students with low marks
- Check attendance issues
- Verify threshold compliance

---

## 📥 Export Format

When you export to Excel, you get a CSV file:

```csv
Register No,Name,CAT1,CAT2,SAT,Assignment,Attendance,EndSem,Total
3122235002054,John Doe,8,15,45,10,85,70,148
3122235002055,Jane Smith,7,14,42,9,90,68,140
```

Can be opened in:
- Microsoft Excel
- Google Sheets
- LibreOffice Calc
- Any spreadsheet software

---

## ⚠️ Important Notes

### Marks Display:
- **"-"** means marks not uploaded yet
- **"0"** means marks uploaded as zero
- **Numbers** show actual marks

### Total Calculation:
- Includes: CAT1 + CAT2 + SAT + Assignment + EndSem
- Excludes: Attendance (shown separately as %)

### Refresh Data:
- Page loads latest data on open
- Refresh browser (F5) to see new uploads

---

## 🎨 Visual Features

### Color Coding:
- **Header**: Purple gradient
- **View Marks Button**: Green (easy to spot)
- **Hover Effects**: Rows highlight on hover
- **Summary Cards**: Light blue gradient

### Responsive Design:
- Works on desktop and tablet
- Horizontal scroll on small screens
- Mobile-friendly layout

---

## 🔧 Troubleshooting

### "No students enrolled yet"
- Upload student list first
- Check subject ID is correct

### Marks showing as "-"
- Marks not uploaded for that assessment
- Upload marks using "Upload Marks" button

### Export not working
- Check browser allows downloads
- Try different browser
- Check file permissions

### Table not loading
- Check internet connection
- Verify server is running
- Check browser console for errors

---

## 📱 Access Points

### From Staff Dashboard:
1. See subject card
2. Click green "View Marks" button
3. Opens marks table

### Direct URL:
```
http://localhost:3000/view-marks/{subjectId}
```

---

## 🎯 Quick Actions

| Action | How To |
|--------|--------|
| View all marks | Default view when page opens |
| Filter CAT1 only | Select "CAT 1" from dropdown |
| Export to Excel | Click "📥 Export to Excel" button |
| Go back | Click "Dashboard" in navbar |
| Refresh data | Press F5 or refresh browser |

---

## 📊 Example View

```
Subject: CS101 - Data Structures
Regulation: R2023 | Semester 1 | 2024-2025

Filter: [All Assessments ▼]  [📥 Export to Excel]

┌────┬──────────────┬─────────────┬──────┬──────┬─────┬────────────┬────────────┬─────────┬───────┐
│S.No│ Register No  │    Name     │ CAT1 │ CAT2 │ SAT │ Assignment │ Attendance │ End Sem │ Total │
├────┼──────────────┼─────────────┼──────┼──────┼─────┼────────────┼────────────┼─────────┼───────┤
│ 1  │ 3122235002054│ John Doe    │  8   │  15  │ 45  │     10     │    85%     │   70    │  148  │
│ 2  │ 3122235002055│ Jane Smith  │  7   │  14  │ 42  │      9     │    90%     │   68    │  140  │
└────┴──────────────┴─────────────┴──────┴──────┴─────┴────────────┴────────────┴─────────┴───────┘

Summary:
┌─────────────────┬───────────┬──────────────────────┐
│ Total Students  │ Threshold │ Assessments Uploaded │
│       60        │    50%    │          ✓           │
└─────────────────┴───────────┴──────────────────────┘
```

---

## 🚀 Benefits

1. **Transparency**: See all marks in one place
2. **Efficiency**: No need to check database
3. **Export**: Easy data sharing
4. **Filtering**: Focus on specific assessments
5. **Summary**: Quick overview of class performance

---

**Version**: 2.2.0  
**Last Updated**: February 2026  
**Status**: Ready to Use ✅
