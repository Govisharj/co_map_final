# 🔌 API Endpoints Complete Guide

## Base URL
```
http://localhost:5000/api
```

## Authentication Header
All protected routes require JWT token:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Authentication Endpoints

### 1. Register User
**POST** `/api/register`

**Body**:
```json
{
  "name": "Dr. Rajesh Kumar",
  "email": "emp001@ssn.edu.in",
  "password": "staff123",
  "role": "staff",
  "department": "CSE",
  "employeeId": "EMP001"
}
```

**Response**:
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "...",
    "name": "Dr. Rajesh Kumar",
    "email": "emp001@ssn.edu.in",
    "role": "staff",
    "department": "CSE"
  }
}
```

### 2. Login
**POST** `/api/login`

**Body**:
```json
{
  "email": "hod.cse@ssn.edu.in",
  "password": "admin123"
}
```

**Response**:
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "name": "Dr. Admin",
    "email": "hod.cse@ssn.edu.in",
    "role": "admin",
    "department": "CSE"
  }
}
```

---

## 📋 Regulation Endpoints

### 3. Get All Regulations
**GET** `/api/regulations`

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
[
  {
    "_id": "...",
    "code": "R2023",
    "name": "Regulation 2023",
    "startYear": 2023,
    "endYear": 2027,
    "department": "CSE",
    "description": "Latest regulation",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### 4. Get Active Regulations
**GET** `/api/regulations/active`

**Headers**: `Authorization: Bearer <token>`

**Response**: Same as above, filtered by `isActive: true`

### 5. Create Regulation (Admin Only)
**POST** `/api/regulations`

**Headers**: `Authorization: Bearer <token>`

**Body**:
```json
{
  "code": "R2024",
  "name": "Regulation 2024",
  "startYear": 2024,
  "endYear": 2028,
  "department": "CSE",
  "description": "New regulation for 2024 batch"
}
```

**Response**:
```json
{
  "_id": "...",
  "code": "R2024",
  "name": "Regulation 2024",
  "startYear": 2024,
  "endYear": 2028,
  "department": "CSE",
  "description": "New regulation for 2024 batch",
  "isActive": true,
  "createdAt": "2024-03-05T00:00:00.000Z"
}
```

### 6. Update Regulation (Admin Only)
**PUT** `/api/regulations/:id`

**Headers**: `Authorization: Bearer <token>`

**Body**:
```json
{
  "isActive": false
}
```

---

## 📚 Subject Endpoints

### 7. Create/Update Subject
**POST** `/api/create-subject`

**Headers**: `Authorization: Bearer <token>`

**Body (Admin)**:
```json
{
  "department": "CSE",
  "regulation": "R2023",
  "academicYear": "2024-2025",
  "semester": 3,
  "yearLevel": 2,
  "subjectCode": "CS201",
  "subjectName": "Data Structures",
  "credits": 4,
  "subjectType": "Theory",
  "threshold": 50,
  "section": "A"
}
```

**Body (Staff)**:
```json
{
  "department": "CSE",
  "regulation": "R2023",
  "academicYear": "2024-2025",
  "semester": 3,
  "yearLevel": 2,
  "subjectCode": "CS201",
  "subjectName": "Data Structures",
  "credits": 4,
  "subjectType": "Theory",
  "className": "2nd Year CSE A",
  "section": "A",
  "teacherName": "Dr. Rajesh Kumar"
}
```

**Response**:
```json
{
  "_id": "...",
  "department": "CSE",
  "regulation": "R2023",
  "academicYear": "2024-2025",
  "semester": 3,
  "yearLevel": 2,
  "subjectCode": "CS201",
  "subjectName": "Data Structures",
  "credits": 4,
  "subjectType": "Theory",
  "threshold": 50,
  "enrolledBy": "...",
  "className": "2nd Year CSE A",
  "section": "A",
  "teacherName": "Dr. Rajesh Kumar",
  "isAdminCreated": false,
  "createdAt": "2024-03-05T00:00:00.000Z",
  "updatedAt": "2024-03-05T00:00:00.000Z"
}
```

### 8. Get Subject (Auto-fill)
**POST** `/api/get-subject`

**Headers**: `Authorization: Bearer <token>`

**Body**:
```json
{
  "subjectCode": "CS201",
  "regulation": "R2023",
  "academicYear": "2024-2025"
}
```

**Response**:
```json
{
  "_id": "...",
  "subjectCode": "CS201",
  "subjectName": "Data Structures",
  "credits": 4,
  "subjectType": "Theory",
  "threshold": 50
}
```

### 9. Get All Subjects
**GET** `/api/subjects?regulation=R2023&department=CSE`

**Headers**: `Authorization: Bearer <token>`

**Query Parameters**:
- `regulation` (optional)
- `department` (optional)
- `academicYear` (optional)
- `yearLevel` (optional)

**Response**: Array of subjects

### 10. Get My Subjects (Staff)
**GET** `/api/my-subjects`

**Headers**: `Authorization: Bearer <token>`

**Response**: Array of subjects enrolled by the logged-in staff

### 11. Get Admin-Created Subjects
**GET** `/api/admin-subjects?regulation=R2023&department=CSE`

**Headers**: `Authorization: Bearer <token>`

**Response**: Array of admin-created base subjects

### 12. Update Threshold (Admin Only)
**PATCH** `/api/subjects/:id/threshold`

**Headers**: `Authorization: Bearer <token>`

**Body**:
```json
{
  "threshold": 55
}
```

---

## 👥 Student Endpoints

### 13. Upload Students
**POST** `/api/upload-students/:subjectId`

**Headers**: 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Body**: FormData with file

**Response**:
```json
{
  "message": "Students uploaded successfully",
  "enrolled": 45,
  "skipped": 5,
  "total": 50,
  "details": ["Already enrolled: 22CS001 - Rahul Kumar", ...]
}
```

### 14. Get Enrolled Students
**GET** `/api/subjects/:subjectId/students`

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
[
  {
    "_id": "...",
    "subjectId": "...",
    "studentId": {
      "_id": "...",
      "regNo": "22CS001",
      "name": "Rahul Kumar",
      "department": "CSE",
      "regulation": "R2021",
      "yearLevel": 3
    },
    "enrolledBy": "...",
    "enrolledAt": "2024-03-05T00:00:00.000Z",
    "status": "Active"
  }
]
```

---

## 📝 Assessment Endpoints (CAT1, CAT2)

### 15. Upload CAT Marks
**POST** `/api/upload-cat/:subjectId`

**Headers**: 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Body**: 
- `file`: Excel file
- `assessmentType`: "CAT1" or "CAT2"

**Response**:
```json
{
  "message": "CAT1 marks uploaded successfully",
  "uploaded": 45,
  "absent": 5,
  "skipped": 0,
  "total": 50
}
```

### 16. Get Assessments
**GET** `/api/assessments/:subjectId?assessmentType=CAT1`

**Headers**: `Authorization: Bearer <token>`

**Query Parameters**:
- `assessmentType` (optional): CAT1, CAT2, SAT, Assignment, Attendance, EndSem

**Response**:
```json
[
  {
    "_id": "...",
    "subjectId": "...",
    "studentId": {
      "regNo": "22CS001",
      "name": "Rahul Kumar"
    },
    "assessmentType": "CAT1",
    "marksObtained": 85,
    "maxMarks": 100,
    "uploadedBy": "...",
    "uploadedAt": "2024-03-05T00:00:00.000Z"
  }
]
```

### 17. Get Internal Absentees
**GET** `/api/internal-absentees/:subjectId?examType=CAT1`

**Headers**: `Authorization: Bearer <token>`

**Query Parameters**:
- `examType` (optional): CAT1, CAT2, BOTH

**Response**:
```json
[
  {
    "_id": "...",
    "subjectId": "...",
    "studentId": {
      "regNo": "22CS002",
      "name": "Sneha Patel"
    },
    "regNo": "22CS002",
    "examType": "CAT1",
    "regulation": "R2021",
    "department": "CSE",
    "markedBy": "...",
    "markedAt": "2024-03-05T00:00:00.000Z"
  }
]
```

---

## 🎯 SAT Endpoints

### 18. Create/Update SAT CO Mapping
**POST** `/api/sat-co-mapping/:subjectId`

**Headers**: `Authorization: Bearer <token>`

**Body**:
```json
{
  "coCount": 5,
  "mapping": {
    "1": 1,
    "2": 2,
    "3": 3,
    "4": 3,
    "5": 4
  }
}
```

**Response**:
```json
{
  "message": "CO mapping saved successfully",
  "mapping": {
    "_id": "...",
    "subjectId": "...",
    "examType": "SAT",
    "regulation": "R2021",
    "department": "CSE",
    "questionCount": 5,
    "coCount": 5,
    "mapping": {
      "1": 1,
      "2": 2,
      "3": 3,
      "4": 3,
      "5": 4
    },
    "createdBy": "...",
    "createdAt": "2024-03-05T00:00:00.000Z"
  }
}
```

### 19. Get SAT CO Mapping
**GET** `/api/sat-co-mapping/:subjectId`

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
{
  "exists": true,
  "mapping": {
    "_id": "...",
    "subjectId": "...",
    "examType": "SAT",
    "questionCount": 5,
    "coCount": 5,
    "mapping": {
      "1": 1,
      "2": 2,
      "3": 3,
      "4": 3,
      "5": 4
    }
  }
}
```

### 20. Upload SAT Marks
**POST** `/api/upload-sat/:subjectId`

**Headers**: 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Body**: 
- `file`: Excel file
- `teacherName`: "Dr. Rajesh Kumar"

**Response**:
```json
{
  "message": "SAT marks uploaded successfully",
  "uploaded": 5,
  "skipped": 2,
  "total": 7,
  "details": ["Student 22CS001 attended both CAT exams but SAT marks entered."]
}
```

### 21. Get SAT Marks
**GET** `/api/sat-marks/:subjectId`

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
[
  {
    "_id": "...",
    "subjectId": "...",
    "studentId": {
      "regNo": "22CS002",
      "name": "Sneha Patel"
    },
    "regNo": "22CS002",
    "name": "Sneha Patel",
    "regulation": "R2021",
    "questionMarks": [4, 5, 3, 2, 4],
    "total": 18,
    "attendance": 1,
    "teacherName": "Dr. Rajesh Kumar",
    "uploadedBy": "...",
    "uploadedAt": "2024-03-05T00:00:00.000Z"
  }
]
```

---

## 📄 Assignment Endpoints

### 22. Upload Assignment Marks
**POST** `/api/upload-assignment/:subjectId`

**Headers**: 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Body**: 
- `file`: Excel file
- `assignmentNumber`: 1 or 2

**Response**:
```json
{
  "message": "Assignment 1 marks uploaded successfully",
  "uploaded": 45,
  "skipped": 0,
  "total": 45
}
```

### 23. Get Assignment Marks
**GET** `/api/assignment-marks/:subjectId?assignmentNumber=1`

**Headers**: `Authorization: Bearer <token>`

**Query Parameters**:
- `assignmentNumber` (optional): 1 or 2

**Response**:
```json
[
  {
    "_id": "...",
    "subjectId": "...",
    "studentId": {
      "regNo": "22CS001",
      "name": "Rahul Kumar"
    },
    "regNo": "22CS001",
    "name": "Rahul Kumar",
    "assignmentNumber": 1,
    "marks": 85,
    "regulation": "R2021",
    "uploadedBy": "...",
    "uploadedAt": "2024-03-05T00:00:00.000Z"
  }
]
```

### 24. Get Assignment Upload History
**GET** `/api/assignment-uploads/:subjectId`

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
[
  {
    "_id": "...",
    "subjectId": "...",
    "assignmentNumber": 1,
    "subjectCode": "CS201",
    "totalStudents": 45,
    "uploadedCount": 45,
    "skippedCount": 0,
    "fileName": "assignment1_marks.xlsx",
    "uploadedBy": {
      "name": "Dr. Rajesh Kumar",
      "email": "emp001@ssn.edu.in"
    },
    "uploadedAt": "2024-03-05T00:00:00.000Z"
  }
]
```

---

## 🎓 End Semester Endpoints

### 25. Create/Update End Semester CO Mapping
**POST** `/api/endsem-co-mapping/:subjectId`

**Headers**: `Authorization: Bearer <token>`

**Body**:
```json
{
  "coCount": 5,
  "mapping": {
    "1": 1, "2": 2, "3": 3, "4": 4, "5": 5,
    "6": 1, "7": 2, "8": 3, "9": 4, "10": 5,
    "11": 1, "12": 1, "13": 2, "14": 2,
    "15": 3, "16": 3, "17": 4, "18": 4,
    "19": 5, "20": 5
  }
}
```

**Response**:
```json
{
  "message": "End Semester CO mapping saved successfully",
  "mapping": {
    "_id": "...",
    "subjectId": "...",
    "regulation": "R2021",
    "coCount": 5,
    "mapping": { ... },
    "createdBy": "...",
    "createdAt": "2024-03-05T00:00:00.000Z"
  }
}
```

### 26. Get End Semester CO Mapping
**GET** `/api/endsem-co-mapping/:subjectId`

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
{
  "exists": true,
  "mapping": {
    "_id": "...",
    "subjectId": "...",
    "coCount": 5,
    "mapping": { ... }
  }
}
```

### 27. Upload End Semester Marks
**POST** `/api/upload-endsem/:subjectId`

**Headers**: 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Body**: FormData with file

**Response**:
```json
{
  "message": "End Semester marks uploaded successfully",
  "uploaded": 45,
  "absent": 2,
  "skipped": 0,
  "total": 47
}
```

### 28. Get End Semester Marks
**GET** `/api/endsem-marks/:subjectId`

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
[
  {
    "_id": "...",
    "subjectId": "...",
    "studentId": {
      "regNo": "22CS001",
      "name": "Rahul Kumar"
    },
    "regNo": "22CS001",
    "name": "Rahul Kumar",
    "regulation": "R2021",
    "partA": [2, 2, 1, 2, 2],
    "partB": [6, 5, 6, 5, 6],
    "partC": [10, 0, 12, 0, 10, 0, 11, 0, 12, 0],
    "total": 85,
    "attendance": 1,
    "uploadedBy": "...",
    "uploadedAt": "2024-03-05T00:00:00.000Z"
  }
]
```

### 29. Get End Semester Upload History
**GET** `/api/endsem-uploads/:subjectId`

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
[
  {
    "_id": "...",
    "subjectId": "...",
    "subjectCode": "CS201",
    "totalStudents": 47,
    "uploadedCount": 45,
    "absentCount": 2,
    "skippedCount": 0,
    "fileName": "endsem_marks.xlsx",
    "uploadedBy": {
      "name": "Dr. Rajesh Kumar",
      "email": "emp001@ssn.edu.in"
    },
    "uploadedAt": "2024-03-05T00:00:00.000Z"
  }
]
```

---

## 🔍 Error Responses

### 400 Bad Request
```json
{
  "message": "Invalid input data"
}
```

### 401 Unauthorized
```json
{
  "message": "Access denied. No token provided."
}
```

### 403 Forbidden
```json
{
  "message": "Access denied. Admin only."
}
```

### 404 Not Found
```json
{
  "message": "Subject not found"
}
```

### 500 Internal Server Error
```json
{
  "message": "Error uploading marks",
  "error": "Detailed error message"
}
```

---

## 📝 Testing with Postman/Thunder Client

### 1. Login First
```
POST http://localhost:5000/api/login
Body: { "email": "hod.cse@ssn.edu.in", "password": "admin123" }
```

### 2. Copy Token
From response: `token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."`

### 3. Use Token in Headers
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Test Protected Routes
All subsequent requests must include the Authorization header.

---

**Happy Testing! 🚀**
