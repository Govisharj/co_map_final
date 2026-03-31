# SSN College Curriculum Mapping System - Project Flow

## 🎓 System Overview

This is a department-wise curriculum mapping system for SSN College of Engineering where:
- Only **@ssn.edu.in** email addresses are allowed
- Each department has its own **Admin (HOD)**
- **Staff members** can enroll subjects and upload assessments
- Complete assessment tracking: CAT1, CAT2, SAT, Assignment, Attendance, EndSem

---

## 👥 User Roles

### 1. Admin (HOD - Head of Department)
**Email Format**: `hod.{department}@ssn.edu.in`
- Example: `hod.cse@ssn.edu.in`, `hod.ece@ssn.edu.in`

**Responsibilities**:
- ✅ Set threshold values for subjects in their department
- ✅ Manage regulations for their department
- ✅ View all subjects and assessments in their department
- ✅ Create staff accounts
- ✅ Approve/manage department-specific settings

### 2. Staff (Faculty/Teachers)
**Email Format**: `{employeeId}@ssn.edu.in`
- Example: `emp001@ssn.edu.in`, `emp002@ssn.edu.in`

**Responsibilities**:
- ✅ Enroll subjects for classes (same or different department)
- ✅ Upload student lists for their subjects
- ✅ Upload assessment marks:
  - CAT 1 (Continuous Assessment Test 1)
  - CAT 2 (Continuous Assessment Test 2)
  - SAT (Summative Assessment Test)
  - Assignment marks
  - Attendance percentage
  - End Semester marks
- ✅ View enrolled students and their performance

---

## 🔐 Email Validation

**IMPORTANT**: Only SSN email addresses are allowed!

✅ Valid Emails:
- `hod.cse@ssn.edu.in`
- `emp001@ssn.edu.in`
- `faculty.name@ssn.edu.in`

❌ Invalid Emails:
- `admin@gmail.com`
- `teacher@college.edu`
- `user@yahoo.com`

---

## 📋 Complete Workflow

### Step 1: Admin (HOD) Setup

1. **Login as HOD**
   - Email: `hod.cse@ssn.edu.in`
   - Password: `admin123` (default)

2. **Create/Manage Regulations**
   - Go to "Regulations" page
   - Create regulation (e.g., R2021, R2023)
   - Set department, start year, end year

3. **Set Threshold Values**
   - When creating/editing subjects
   - Set pass percentage (e.g., 50%)
   - Threshold applies to that subject for that regulation and academic year

### Step 2: Staff Enrollment Process

1. **Login as Staff**
   - Email: `emp001@ssn.edu.in`
   - Password: `staff123` (default)

2. **Enroll a Subject**
   - Go to Dashboard
   - Fill in subject details:
     - Department (can be same or different)
     - Regulation (R2021, R2023, etc.)
     - Academic Year (2024-2025)
     - Semester (1-8)
     - Year Level (1-4)
     - Subject Code (e.g., CS101)
     - Subject Name (e.g., Data Structures)
     - Credits
     - Subject Type (Theory/Lab/Project)
     - Class Name (e.g., "3rd Year CSE A")
     - Section (A, B, C)
   - Threshold is set by Admin (read-only for staff)

3. **Upload Student List**
   - After creating subject, upload Excel/CSV file
   - Required columns: `regNo`, `name`
   - Optional: `department`, `regulation`, `yearLevel`, `email`, `phone`
   - Supported formats: `.csv`, `.xls`, `.xlsx`

### Step 3: Upload Assessments

Staff can upload marks for different assessments:

#### A. CAT 1 (Continuous Assessment Test 1)
- Upload Excel/CSV with columns: `regNo`, `marks`
- Max marks: Usually 50 or 100
- System stores marks for each student

#### B. CAT 2 (Continuous Assessment Test 2)
- Same format as CAT 1
- Upload Excel/CSV with: `regNo`, `marks`

#### C. SAT (Summative Assessment Test)
- Upload Excel/CSV with: `regNo`, `marks`
- Usually conducted mid-semester

#### D. Assignment Marks
- Upload Excel/CSV with: `regNo`, `marks`
- Can be uploaded multiple times (system updates)

#### E. Attendance
- Upload Excel/CSV with: `regNo`, `attendance`
- Attendance is stored as percentage (0-100)

#### F. End Semester Exam
- Upload Excel/CSV with: `regNo`, `marks`
- Final exam marks

---

## 📊 Assessment Upload Format

### Excel/CSV Template

**For Marks (CAT1, CAT2, SAT, Assignment, EndSem)**:
```
regNo       | marks
------------|-------
SSN001      | 45
SSN002      | 38
SSN003      | 42
```

**For Attendance**:
```
regNo       | attendance
------------|------------
SSN001      | 85.5
SSN002      | 92.0
SSN003      | 78.5
```

### Supported File Formats
- ✅ CSV (`.csv`)
- ✅ Excel 2007+ (`.xlsx`)
- ✅ Excel 97-2003 (`.xls`)

---

## 🗂️ Database Structure

### Collections

1. **teachers** - Admin and Staff users
   - name, email (@ssn.edu.in only)
   - password (hashed)
   - role (admin/staff)
   - department (CSE, ECE, EEE, etc.)
   - employeeId

2. **students** - Student information
   - regNo (unique)
   - name
   - department
   - regulation
   - yearLevel
   - email, phone

3. **subjects** - Subject enrollment
   - department
   - regulation
   - academicYear
   - semester, yearLevel
   - subjectCode, subjectName
   - credits, subjectType
   - threshold (set by admin)
   - enrolledBy (staff who created)
   - className, section

4. **enrollments** - Student-Subject mapping
   - subjectId
   - studentId
   - enrolledBy (staff)
   - status (Active/Completed/Dropped/Failed)
   - finalMarks, grade, isPassed

5. **assessments** - All assessment marks
   - subjectId
   - studentId
   - assessmentType (CAT1/CAT2/SAT/Assignment/Attendance/EndSem)
   - marksObtained
   - maxMarks
   - attendancePercentage (for attendance type)
   - uploadedBy (staff)

6. **regulations** - Curriculum regulations
   - code (R2021, R2023)
   - name
   - startYear, endYear
   - department
   - isActive

---

## 🔄 Complete User Journey

### Admin (HOD) Journey

```
Login (hod.cse@ssn.edu.in)
    ↓
Dashboard
    ↓
Create Regulation (R2023 for CSE)
    ↓
Set Threshold for Subjects
    ↓
View Department Reports
    ↓
Manage Staff Access
```

### Staff Journey

```
Login (emp001@ssn.edu.in)
    ↓
Dashboard
    ↓
Enroll Subject
    ↓
Upload Student List
    ↓
Upload CAT 1 Marks
    ↓
Upload CAT 2 Marks
    ↓
Upload SAT Marks
    ↓
Upload Assignment Marks
    ↓
Upload Attendance
    ↓
Upload End Semester Marks
    ↓
View Student Performance
    ↓
Generate Reports (Future)
```

---

## 🎯 Key Features

### 1. Email Validation
- Only @ssn.edu.in emails allowed
- Validation on both frontend and backend
- Error message for invalid emails

### 2. Department-wise Access
- Each department has its own admin (HOD)
- Staff can enroll subjects in their department
- Cross-department subject enrollment allowed

### 3. Threshold Management
- Admin sets threshold per subject
- Threshold specific to regulation and academic year
- Staff cannot modify threshold

### 4. Multiple Assessment Types
- CAT 1, CAT 2, SAT
- Assignment marks
- Attendance percentage
- End Semester marks
- Each stored separately

### 5. File Format Support
- CSV files
- Excel files (.xls, .xlsx)
- Flexible column naming

### 6. Duplicate Prevention
- Students can't be enrolled twice in same subject
- Assessment marks are updated if uploaded again
- Unique constraints on database

---

## 📝 Default Credentials

### Department Admins (HODs)
| Department | Email | Password |
|------------|-------|----------|
| CSE | hod.cse@ssn.edu.in | admin123 |
| ECE | hod.ece@ssn.edu.in | admin123 |
| EEE | hod.eee@ssn.edu.in | admin123 |
| MECH | hod.mech@ssn.edu.in | admin123 |
| CIVIL | hod.civil@ssn.edu.in | admin123 |

### Sample Staff
| Name | Email | Password | Department |
|------|-------|----------|------------|
| Dr. Rajesh Kumar | emp001@ssn.edu.in | staff123 | CSE |
| Dr. Priya Sharma | emp002@ssn.edu.in | staff123 | CSE |
| Dr. Arun Prakash | emp003@ssn.edu.in | staff123 | ECE |

---

## 🚀 Getting Started

1. **Install Dependencies**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. **Seed Database**
   ```bash
   cd server
   npm run seed
   ```

3. **Start Backend**
   ```bash
   cd server
   npm start
   ```

4. **Start Frontend**
   ```bash
   cd client
   npm start
   ```

5. **Login**
   - Go to http://localhost:3000
   - Use HOD or Staff credentials
   - Start enrolling subjects!

---

## 🔮 Future Enhancements (CO Mapping)

- Course Outcome (CO) mapping
- Program Outcome (PO) mapping
- Attainment calculation
- Reports and analytics
- Grade calculation based on threshold
- Student portal
- Parent portal

---

## 📞 Support

For issues:
1. Check email format (@ssn.edu.in)
2. Verify user role (admin/staff)
3. Check department access
4. Review file format for uploads
5. Check server console logs

---

**Version**: 2.0.0  
**Last Updated**: February 2026  
**Status**: Production Ready ✅
