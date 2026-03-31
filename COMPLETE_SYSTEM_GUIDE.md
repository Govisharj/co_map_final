# 🎓 Smart Curriculum Mapping and CO Attainment System - Complete Guide

## 📋 Table of Contents
1. [System Overview](#system-overview)
2. [Technology Stack](#technology-stack)
3. [Database Collections](#database-collections)
4. [User Roles](#user-roles)
5. [Complete Workflow](#complete-workflow)
6. [API Endpoints](#api-endpoints)
7. [Excel File Formats](#excel-file-formats)
8. [CO Mapping Process](#co-mapping-process)
9. [Installation Guide](#installation-guide)

---

## 🎯 System Overview

This is a comprehensive MERN stack application for engineering colleges to manage:
- Subject enrollment and faculty allocation
- Student lists and enrollment
- Internal exam marks (CAT1, CAT2)
- SAT marks (for absentees only)
- Assignment marks (Assignment 1 & 2)
- End Semester marks
- CO (Course Outcome) mapping and attainment

### Key Features
✅ JWT-based authentication (24-hour token)
✅ Email restriction: Only @ssn.edu.in emails
✅ Role-based access control (Admin/Staff)
✅ Excel file processing for bulk uploads
✅ Automatic CO mapping and attainment calculation
✅ Attendance tracking for internal exams
✅ SAT eligibility validation (only for CAT absentees)

---

## 💻 Technology Stack

### Frontend
- React.js 19.2.4
- React Router DOM 7.13.0
- Axios for API calls
- XLSX library for Excel processing
- Modern CSS with gradients

### Backend
- Node.js with Express.js 5.2.1
- MongoDB with Mongoose 9.2.1
- JWT for authentication
- Bcrypt for password hashing
- Multer for file uploads
- XLSX for Excel parsing

---

## 🗄️ Database Collections

### 1. teachers
Stores all users (Admin and Staff)
```javascript
{
  name: String,
  email: String (@ssn.edu.in only),
  password: String (hashed),
  role: "admin" | "staff",
  department: String,
  employeeId: String,
  isActive: Boolean,
  createdAt: Date
}
```

### 2. students
Stores all student information
```javascript
{
  regNo: String (unique),
  name: String,
  department: String,
  regulation: String,
  yearLevel: Number,
  email: String,
  phone: String,
  createdAt: Date
}
```

### 3. subjects
Stores subjects (both admin-created and staff-enrolled)
```javascript
{
  department: String,
  regulation: String,
  academicYear: String,
  semester: Number,
  yearLevel: Number,
  subjectCode: String,
  subjectName: String,
  credits: Number,
  subjectType: "Theory" | "Lab" | "Project",
  threshold: Number,
  enrolledBy: ObjectId (ref: Teacher),
  className: String,
  section: String,
  teacherName: String,
  isAdminCreated: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### 4. regulations
Stores curriculum regulations
```javascript
{
  code: String (unique),
  name: String,
  startYear: Number,
  endYear: Number,
  department: String,
  description: String,
  isActive: Boolean,
  createdAt: Date
}
```

### 5. enrollments
Links students to subjects
```javascript
{
  subjectId: ObjectId (ref: Subject),
  studentId: ObjectId (ref: Student),
  enrolledBy: ObjectId (ref: Teacher),
  enrolledAt: Date,
  status: "Active" | "Completed" | "Dropped" | "Failed",
  finalMarks: Number,
  grade: String,
  isPassed: Boolean
}
```

### 6. assessments
Stores CAT1, CAT2, and other assessment marks
```javascript
{
  subjectId: ObjectId (ref: Subject),
  studentId: ObjectId (ref: Student),
  assessmentType: "CAT1" | "CAT2" | "SAT" | "Assignment" | "Attendance" | "EndSem",
  marksObtained: Number,
  maxMarks: Number,
  attendancePercentage: Number,
  uploadedBy: ObjectId (ref: Teacher),
  uploadedAt: Date
}
```

### 7. internal_absentees
Tracks students absent in CAT exams
```javascript
{
  subjectId: ObjectId (ref: Subject),
  studentId: ObjectId (ref: Student),
  regNo: String,
  examType: "CAT1" | "CAT2" | "BOTH",
  regulation: String,
  department: String,
  academicYear: String,
  yearLevel: Number,
  section: String,
  markedBy: ObjectId (ref: Teacher),
  markedAt: Date
}
```

### 8. sat_marks
Stores SAT exam marks (for absentees only)
```javascript
{
  subjectId: ObjectId (ref: Subject),
  studentId: ObjectId (ref: Student),
  regNo: String,
  name: String,
  regulation: String,
  department: String,
  academicYear: String,
  yearLevel: Number,
  section: String,
  teacherName: String,
  questionMarks: [Number],
  total: Number,
  attendance: 0 | 1,
  uploadedBy: ObjectId (ref: Teacher),
  uploadedAt: Date
}
```

### 9. co_mappings
Stores CO mappings for SAT and End Semester
```javascript
{
  subjectId: ObjectId (ref: Subject),
  examType: "SAT" | "EndSem",
  regulation: String,
  department: String,
  academicYear: String,
  yearLevel: Number,
  section: String,
  questionCount: Number,
  coCount: Number,
  mapping: Map<String, Number>,
  createdBy: ObjectId (ref: Teacher),
  createdAt: Date,
  updatedAt: Date
}
```

### 10. assignment_results
Stores assignment marks
```javascript
{
  subjectId: ObjectId (ref: Subject),
  studentId: ObjectId (ref: Student),
  regNo: String,
  name: String,
  assignmentNumber: 1 | 2,
  marks: Number (0-100),
  regulation: String,
  department: String,
  academicYear: String,
  yearLevel: Number,
  semester: Number,
  section: String,
  uploadedBy: ObjectId (ref: Teacher),
  uploadedAt: Date
}
```

### 11. assignment_uploads
Tracks assignment upload history
```javascript
{
  subjectId: ObjectId (ref: Subject),
  assignmentNumber: 1 | 2,
  subjectCode: String,
  regulation: String,
  department: String,
  academicYear: String,
  yearLevel: Number,
  semester: Number,
  section: String,
  totalStudents: Number,
  uploadedCount: Number,
  skippedCount: Number,
  fileName: String,
  uploadedBy: ObjectId (ref: Teacher),
  uploadedAt: Date
}
```

### 12. endsem_results
Stores End Semester exam marks
```javascript
{
  subjectId: ObjectId (ref: Subject),
  studentId: ObjectId (ref: Student),
  regNo: String,
  name: String,
  regulation: String,
  department: String,
  academicYear: String,
  yearLevel: Number,
  semester: Number,
  section: String,
  partA: [Number], // Q1-Q5 (2 marks each)
  partB: [Number], // Q6-Q10 (6 marks each)
  partC: [Number], // Q11-Q20 (12 marks each)
  total: Number,
  attendance: 0 | 1,
  uploadedBy: ObjectId (ref: Teacher),
  uploadedAt: Date
}
```

### 13. endsem_co_mappings
Stores End Semester CO mappings
```javascript
{
  subjectId: ObjectId (ref: Subject),
  regulation: String,
  department: String,
  academicYear: String,
  yearLevel: Number,
  section: String,
  coCount: Number (1-6),
  mapping: Map<String, Number>, // All 20 questions
  createdBy: ObjectId (ref: Teacher),
  createdAt: Date,
  updatedAt: Date
}
```

### 14. endsem_uploads
Tracks End Semester upload history
```javascript
{
  subjectId: ObjectId (ref: Subject),
  subjectCode: String,
  regulation: String,
  department: String,
  academicYear: String,
  yearLevel: Number,
  semester: Number,
  section: String,
  totalStudents: Number,
  uploadedCount: Number,
  absentCount: Number,
  skippedCount: Number,
  fileName: String,
  uploadedBy: ObjectId (ref: Teacher),
  uploadedAt: Date
}
```

---

## 👥 User Roles

### Admin (HOD - Head of Department)
**Email Format**: hod.{department}@ssn.edu.in

**Capabilities**:
- ✅ Create and manage regulations
- ✅ Create base subjects with thresholds
- ✅ Set and update threshold values
- ✅ View all subjects in department
- ✅ View all uploaded marks
- ✅ Manage staff members
- ✅ View department-wide statistics

### Staff (Faculty/Teachers)
**Email Format**: {employeeId}@ssn.edu.in

**Capabilities**:
- ✅ Enroll subjects (using admin-created subjects)
- ✅ Upload student lists
- ✅ Upload CAT1 and CAT2 marks with attendance
- ✅ Create CO mappings for SAT and End Semester
- ✅ Upload SAT marks (only for absentees)
- ✅ Upload Assignment marks (Assignment 1 & 2)
- ✅ Upload End Semester marks
- ✅ View marks and statistics
- ❌ Cannot modify thresholds

---

## 🔄 Complete Workflow

### Phase 1: Admin Setup

**Step 1: Create Regulations**
1. Admin logs in
2. Navigates to Regulations page
3. Creates regulations (R2020, R2021, R2023, R2024, etc.)
4. Sets start year, end year, department
5. Marks as active

**Step 2: Create Base Subjects**
1. Admin navigates to Dashboard
2. Clicks "Enroll New Subject"
3. Fills in subject details:
   - Department
   - Regulation (from dropdown)
   - Academic Year
   - Semester
   - Year Level
   - Subject Code
   - Subject Name
   - Credits
   - Subject Type
   - Section
   - **Threshold** (pass percentage)
4. Submits form
5. Base subject is created (visible to all staff)

### Phase 2: Staff Enrollment

**Step 3: Staff Enrolls Subject**
1. Staff logs in
2. Navigates to Dashboard
3. Clicks "Enroll New Subject"
4. Selects from admin-created subjects or enters manually
5. Auto-fill feature populates:
   - Subject Name
   - Credits
   - Subject Type
   - **Threshold** (read-only from admin)
6. Adds class-specific details:
   - Class Name
   - Section
   - Teacher Name
7. Submits form
8. Redirected to Student Upload page

**Step 4: Upload Student List**
1. Staff prepares Excel file with columns:
   - Register Number (required)
   - Student Name (required)
   - Department (optional)
   - Regulation (optional)
   - Year Level (optional)
   - Email (optional)
   - Phone (optional)
2. Uploads file
3. System processes:
   - Creates student records (if new)
   - Creates enrollment records
   - Prevents duplicates
4. Shows statistics

### Phase 3: Internal Assessments

**Step 5: Upload CAT1 Marks**
1. Staff navigates to subject
2. Clicks "Upload Marks" → "CAT1"
3. Prepares Excel file:
   - Register Number
   - Marks (or -1 for absent)
   - Attendance (1 = present, 0 = absent)
4. Uploads file
5. System:
   - Stores marks in assessments collection
   - Marks absentees in internal_absentees collection
   - Shows statistics (uploaded, absent, skipped)

**Step 6: Upload CAT2 Marks**
- Same process as CAT1
- Absentees are tracked separately

**Step 7: Upload SAT Marks (For Absentees Only)**

**Step 7a: Create CO Mapping**
1. Staff clicks "SAT CO Mapping"
2. System determines question count based on regulation:
   - R2017, R2021: 5 questions
   - R2023, R2024: 6 questions
3. Staff maps each question to a CO:
   - Q1 → CO1
   - Q2 → CO2
   - Q3 → CO3
   - Q4 → CO3
   - Q5 → CO4
   - (Q6 → CO5 for R2023+)
4. Saves mapping (prevents duplicates)

**Step 7b: Upload SAT Marks**
1. Staff prepares Excel file:
   - Reg_No
   - Student_Name
   - Q1, Q2, Q3, Q4, Q5 (Q6 for R2023+)
   - Total
2. For absent students: all marks = -1, Total = -1
3. Uploads file
4. System validates:
   - If Total > 0: Check if student was absent in CAT
   - If not absent in CAT: Reject with error
   - If absent in CAT: Accept marks
5. Stores marks in sat_marks collection

### Phase 4: Assignments

**Step 8: Upload Assignment Marks**
1. Staff clicks "Upload Marks" → "Assignment 1" or "Assignment 2"
2. Prepares Excel file:
   - Register Number
   - Student Name
   - Marks (0-100)
3. Uploads file
4. System:
   - Validates marks (0-100 range)
   - Stores in assignment_results collection
   - Creates upload history in assignment_uploads
5. Shows statistics

### Phase 5: End Semester

**Step 9: Create End Semester CO Mapping**
1. Staff clicks "End Semester CO Mapping"
2. Selects number of COs (1-6)
3. Maps all 20 questions to COs:
   - Part A: Q1-Q5 (2 marks each)
   - Part B: Q6-Q10 (6 marks each)
   - Part C: Q11-Q20 (12 marks each, either/or)
4. Example mapping:
   - Q1 → CO1, Q2 → CO2, Q3 → CO3
   - Q6 → CO1, Q7 → CO2, Q8 → CO3
   - Q11 → CO4, Q12 → CO4 (either/or)
5. Saves mapping

**Step 10: Upload End Semester Marks**
1. Staff prepares Excel file:
   - Register No
   - Name
   - Q1, Q2, ..., Q20
   - Total
2. For absent students: all marks = -1, Total = -30
3. Uploads file
4. System:
   - Validates enrollment
   - Detects absentees (all -1 and Total = -30)
   - Stores in endsem_results collection
   - Creates upload history
5. Shows statistics (uploaded, absent, skipped)

### Phase 6: View and Analyze

**Step 11: View Marks**
1. Staff clicks "View Marks" on subject card
2. System displays table with:
   - All students
   - CAT1, CAT2, SAT marks
   - Assignment 1, Assignment 2 marks
   - Attendance percentage
   - End Semester marks
   - Total marks
3. Filter by assessment type
4. Export to Excel

**Step 12: CO Attainment Analysis**
1. System calculates CO attainment based on:
   - CO mappings for SAT and End Semester
   - Student marks for each question
   - Threshold values
2. Generates CO attainment reports
3. Shows attainment percentages per CO

---

## 🔌 API Endpoints

### Authentication
```
POST /api/register - Register new user (admin creates staff)
POST /api/login - User login
```

### Regulations
```
GET /api/regulations - Get all regulations
GET /api/regulations/active - Get active regulations
POST /api/regulations - Create regulation (admin only)
PUT /api/regulations/:id - Update regulation (admin only)
```

### Subjects
```
POST /api/create-subject - Create/update subject
POST /api/get-subject - Get subject for auto-fill
GET /api/subjects - Get all subjects with filters
GET /api/my-subjects - Get staff's enrolled subjects
GET /api/admin-subjects - Get admin-created subjects
PATCH /api/subjects/:id/threshold - Update threshold (admin only)
```

### Students
```
POST /api/upload-students/:subjectId - Upload student list
GET /api/subjects/:subjectId/students - Get enrolled students
```

### Assessments (CAT1, CAT2)
```
POST /api/upload-cat/:subjectId - Upload CAT marks with attendance
GET /api/assessments/:subjectId - Get all assessments
GET /api/internal-absentees/:subjectId - Get absentees list
```

### SAT
```
POST /api/sat-co-mapping/:subjectId - Create/update SAT CO mapping
GET /api/sat-co-mapping/:subjectId - Get SAT CO mapping
POST /api/upload-sat/:subjectId - Upload SAT marks
GET /api/sat-marks/:subjectId - Get SAT marks
```

### Assignments
```
POST /api/upload-assignment/:subjectId - Upload assignment marks
GET /api/assignment-marks/:subjectId - Get assignment marks
GET /api/assignment-uploads/:subjectId - Get upload history
```

### End Semester
```
POST /api/endsem-co-mapping/:subjectId - Create/update End Sem CO mapping
GET /api/endsem-co-mapping/:subjectId - Get End Sem CO mapping
POST /api/upload-endsem/:subjectId - Upload End Semester marks
GET /api/endsem-marks/:subjectId - Get End Semester marks
GET /api/endsem-uploads/:subjectId - Get upload history
```

---

## 📊 Excel File Formats

### Student List Upload
```
| Register Number | Student Name | Department | Regulation | Year Level | Email | Phone |
|-----------------|--------------|------------|------------|------------|-------|-------|
| 22CS001         | Rahul Kumar  | CSE        | R2021      | 3          | ...   | ...   |
| 22CS002         | Sneha Patel  | CSE        | R2021      | 3          | ...   | ...   |
```

### CAT Marks Upload
```
| Register Number | Marks | Attendance |
|-----------------|-------|------------|
| 22CS001         | 85    | 1          |
| 22CS002         | -1    | 0          |
```
- Marks: Actual marks or -1 for absent
- Attendance: 1 = present, 0 = absent

### SAT Marks Upload (5 questions for R2021)
```
| Reg_No  | Student_Name | Q1 | Q2 | Q3 | Q4 | Q5 | Total |
|---------|--------------|----|----|----|----|----| ------|
| 22CS002 | Sneha Patel  | 4  | 5  | 3  | 2  | 4  | 18    |
| 22CS005 | Amit Shah    | -1 | -1 | -1 | -1 | -1 | -1    |
```

### SAT Marks Upload (6 questions for R2023)
```
| Reg_No  | Student_Name | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Total |
|---------|--------------|----|----|----|----|----|----|-------|
| 23CS002 | Priya Singh  | 4  | 5  | 3  | 2  | 4  | 5  | 23    |
```

### Assignment Marks Upload
```
| Register Number | Student Name | Marks |
|-----------------|--------------|-------|
| 22CS001         | Rahul Kumar  | 85    |
| 22CS002         | Sneha Patel  | 92    |
```
- Marks: 0-100

### End Semester Marks Upload
```
| Register No | Name        | Q1 | Q2 | ... | Q20 | Total |
|-------------|-------------|----|----|-----|-----|-------|
| 22CS001     | Rahul Kumar | 2  | 2  | ... | 10  | 85    |
| 22CS002     | Sneha Patel | -1 | -1 | ... | -1  | -30   |
```
- Part A: Q1-Q5 (2 marks each)
- Part B: Q6-Q10 (6 marks each)
- Part C: Q11-Q20 (12 marks each)
- Absent: All -1, Total = -30

---

## 🎯 CO Mapping Process

### SAT CO Mapping

**Regulation-Based Question Count**:
- R2017, R2021: 5 questions
- R2023, R2024: 6 questions

**Mapping Example (5 questions)**:
```json
{
  "1": 1,  // Q1 → CO1
  "2": 2,  // Q2 → CO2
  "3": 3,  // Q3 → CO3
  "4": 3,  // Q4 → CO3
  "5": 4   // Q5 → CO4
}
```

**Duplicate Prevention**:
- One mapping per subject + regulation + academic year + section
- Update existing mapping if already exists

### End Semester CO Mapping

**Question Structure**:
- Part A: Q1-Q5 (2 marks each) = 10 marks
- Part B: Q6-Q10 (6 marks each) = 30 marks
- Part C: Q11-Q20 (12 marks each, either/or) = 60 marks
- Total: 100 marks

**CO Count Selection**: 1-6 COs

**Mapping Example (5 COs)**:
```json
{
  "1": 1, "2": 2, "3": 3, "4": 4, "5": 5,
  "6": 1, "7": 2, "8": 3, "9": 4, "10": 5,
  "11": 1, "12": 1, "13": 2, "14": 2,
  "15": 3, "16": 3, "17": 4, "18": 4,
  "19": 5, "20": 5
}
```

**Either/Or Questions (Part C)**:
- Q11 or Q12 (student attempts one)
- Q13 or Q14
- Q15 or Q16
- Q17 or Q18
- Q19 or Q20

---

## 🚀 Installation Guide

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or remote)
- npm or yarn

### Backend Setup

1. **Navigate to server directory**:
```bash
cd server
```

2. **Install dependencies**:
```bash
npm install
```

3. **Configure environment variables** (server/.env):
```
MONGO_URI=mongodb://127.0.0.1:27017/curriculum_mapping
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
```

4. **Seed database** (optional):
```bash
npm run seed
```

5. **Start server**:
```bash
npm start
# or for development
npm run dev
```

### Frontend Setup

1. **Navigate to client directory**:
```bash
cd client
```

2. **Install dependencies**:
```bash
npm install
```

3. **Start development server**:
```bash
npm start
```

4. **Access application**:
```
http://localhost:3000
```

### Default Credentials

**Admin**:
- Email: hod.cse@ssn.edu.in
- Password: admin123

**Staff**:
- Email: emp001@ssn.edu.in
- Password: staff123

---

## 🔒 Security Features

1. **JWT Authentication**: 24-hour token expiry
2. **Password Hashing**: Bcrypt with 10 rounds
3. **Email Validation**: Only @ssn.edu.in emails
4. **Role-Based Access**: Admin and Staff permissions
5. **Protected Routes**: Token verification middleware
6. **Input Validation**: Server-side validation for all inputs
7. **Duplicate Prevention**: Database indexes and unique constraints

---

## 📈 Key Validations

### SAT Upload Validation
- ✅ Student must be absent in CAT1 or CAT2
- ✅ CO mapping must exist before upload
- ✅ Question count matches regulation
- ❌ Reject if student attended both CATs

### End Semester Validation
- ✅ Student must be enrolled in subject
- ✅ CO mapping must exist before upload
- ✅ All 20 questions must be mapped
- ✅ Absent detection: all -1 and Total = -30

### Assignment Validation
- ✅ Marks must be between 0-100
- ✅ Student must be enrolled in subject
- ✅ Assignment number must be 1 or 2

---

## 🎉 Success!

Your Smart Curriculum Mapping and CO Attainment System is now ready to use!

For support or issues, check the logs in:
- Backend: Console output
- Frontend: Browser console

---

**Version**: 2.0.0  
**Last Updated**: March 2026  
**Status**: Production Ready ✅
