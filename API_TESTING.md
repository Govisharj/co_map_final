# API Testing Guide

## 🧪 Testing with Postman / Thunder Client / cURL

### Base URL
```
http://localhost:5000
```

## 📋 Test Sequence

### 1. Health Check

**Request:**
```http
GET http://localhost:5000/
```

**Expected Response:**
```json
{
  "message": "Smart Curriculum Mapping System API",
  "version": "1.0.0",
  "status": "running"
}
```

---

### 2. Login (Admin)

**Request:**
```http
POST http://localhost:5000/api/login
Content-Type: application/json

{
  "email": "admin@college.edu",
  "password": "admin123"
}
```

**Expected Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "email": "admin@college.edu",
    "role": "admin",
    "department": "Administration"
  }
}
```

**Save the token for subsequent requests!**

---

### 3. Login (Teacher)

**Request:**
```http
POST http://localhost:5000/api/login
Content-Type: application/json

{
  "email": "teacher@college.edu",
  "password": "teacher123"
}
```

**Expected Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439012",
    "name": "John Doe",
    "email": "teacher@college.edu",
    "role": "teacher",
    "department": "Computer Science"
  }
}
```

---

### 4. Register New User

**Request:**
```http
POST http://localhost:5000/api/register
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@college.edu",
  "password": "password123",
  "role": "teacher",
  "department": "Computer Science",
  "employeeId": "EMP003"
}
```

**Expected Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "507f1f77bcf86cd799439013",
    "name": "Jane Smith",
    "email": "jane@college.edu",
    "role": "teacher"
  }
}
```

---

### 5. Get Active Regulations

**Request:**
```http
GET http://localhost:5000/api/regulations/active
Authorization: Bearer <YOUR_TOKEN>
```

**Expected Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439014",
    "code": "R2023",
    "name": "Regulation 2023",
    "startYear": 2023,
    "endYear": null,
    "department": "Computer Science",
    "description": "Latest curriculum regulation",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  {
    "_id": "507f1f77bcf86cd799439015",
    "code": "R2021",
    "name": "Regulation 2021",
    "startYear": 2021,
    "endYear": 2025,
    "department": "Computer Science",
    "description": "Curriculum regulation effective from 2021",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### 6. Create Regulation (Admin Only)

**Request:**
```http
POST http://localhost:5000/api/regulations
Authorization: Bearer <ADMIN_TOKEN>
Content-Type: application/json

{
  "code": "R2024",
  "name": "Regulation 2024",
  "startYear": 2024,
  "endYear": null,
  "department": "Computer Science",
  "description": "New curriculum regulation for 2024"
}
```

**Expected Response:**
```json
{
  "_id": "507f1f77bcf86cd799439016",
  "code": "R2024",
  "name": "Regulation 2024",
  "startYear": 2024,
  "endYear": null,
  "department": "Computer Science",
  "description": "New curriculum regulation for 2024",
  "isActive": true,
  "createdAt": "2024-02-21T00:00:00.000Z"
}
```

---

### 7. Create Subject

**Request:**
```http
POST http://localhost:5000/api/create-subject
Authorization: Bearer <YOUR_TOKEN>
Content-Type: application/json

{
  "college": "ABC Engineering College",
  "department": "Computer Science",
  "regulation": "R2023",
  "semester": 1,
  "yearLevel": 1,
  "academicYear": "2024-2025",
  "subjectCode": "CS101",
  "subjectName": "Programming Fundamentals",
  "credits": 4,
  "subjectType": "Theory",
  "threshold": 50
}
```

**Expected Response:**
```json
{
  "_id": "507f1f77bcf86cd799439017",
  "college": "ABC Engineering College",
  "department": "Computer Science",
  "regulation": "R2023",
  "semester": 1,
  "yearLevel": 1,
  "academicYear": "2024-2025",
  "subjectCode": "CS101",
  "subjectName": "Programming Fundamentals",
  "credits": 4,
  "subjectType": "Theory",
  "threshold": 50,
  "createdBy": "507f1f77bcf86cd799439011",
  "createdAt": "2024-02-21T00:00:00.000Z",
  "updatedAt": "2024-02-21T00:00:00.000Z"
}
```

**Save the _id for uploading students!**

---

### 8. Get Subject Details

**Request:**
```http
POST http://localhost:5000/api/get-subject
Authorization: Bearer <YOUR_TOKEN>
Content-Type: application/json

{
  "subjectCode": "CS101",
  "regulation": "R2023",
  "academicYear": "2024-2025"
}
```

**Expected Response:**
```json
{
  "_id": "507f1f77bcf86cd799439017",
  "college": "ABC Engineering College",
  "department": "Computer Science",
  "regulation": "R2023",
  "semester": 1,
  "yearLevel": 1,
  "academicYear": "2024-2025",
  "subjectCode": "CS101",
  "subjectName": "Programming Fundamentals",
  "credits": 4,
  "subjectType": "Theory",
  "threshold": 50,
  "createdBy": "507f1f77bcf86cd799439011",
  "createdAt": "2024-02-21T00:00:00.000Z",
  "updatedAt": "2024-02-21T00:00:00.000Z"
}
```

---

### 9. Get All Subjects

**Request:**
```http
GET http://localhost:5000/api/subjects
Authorization: Bearer <YOUR_TOKEN>
```

**With Query Parameters:**
```http
GET http://localhost:5000/api/subjects?regulation=R2023&department=Computer Science&yearLevel=1
Authorization: Bearer <YOUR_TOKEN>
```

**Expected Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439017",
    "college": "ABC Engineering College",
    "department": "Computer Science",
    "regulation": "R2023",
    "semester": 1,
    "yearLevel": 1,
    "academicYear": "2024-2025",
    "subjectCode": "CS101",
    "subjectName": "Programming Fundamentals",
    "credits": 4,
    "subjectType": "Theory",
    "threshold": 50,
    "createdBy": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Admin User",
      "email": "admin@college.edu"
    },
    "createdAt": "2024-02-21T00:00:00.000Z",
    "updatedAt": "2024-02-21T00:00:00.000Z"
  }
]
```

---

### 10. Update Subject Threshold (Admin Only)

**Request:**
```http
PATCH http://localhost:5000/api/subjects/507f1f77bcf86cd799439017/threshold
Authorization: Bearer <ADMIN_TOKEN>
Content-Type: application/json

{
  "threshold": 60
}
```

**Expected Response:**
```json
{
  "_id": "507f1f77bcf86cd799439017",
  "college": "ABC Engineering College",
  "department": "Computer Science",
  "regulation": "R2023",
  "semester": 1,
  "yearLevel": 1,
  "academicYear": "2024-2025",
  "subjectCode": "CS101",
  "subjectName": "Programming Fundamentals",
  "credits": 4,
  "subjectType": "Theory",
  "threshold": 60,
  "createdBy": "507f1f77bcf86cd799439011",
  "createdAt": "2024-02-21T00:00:00.000Z",
  "updatedAt": "2024-02-21T10:30:00.000Z"
}
```

---

### 11. Upload Students (Multipart Form Data)

**Request:**
```http
POST http://localhost:5000/api/upload-students/507f1f77bcf86cd799439017
Authorization: Bearer <YOUR_TOKEN>
Content-Type: multipart/form-data

file: <select Excel file>
```

**In Postman:**
1. Select POST method
2. Enter URL with subject ID
3. Go to "Body" tab
4. Select "form-data"
5. Add key "file" with type "File"
6. Select your Excel file
7. Add Authorization header

**Expected Response:**
```json
{
  "message": "Students uploaded successfully",
  "enrolled": 25,
  "skipped": 3,
  "total": 28
}
```

---

### 12. Get Enrolled Students

**Request:**
```http
GET http://localhost:5000/api/subjects/507f1f77bcf86cd799439017/students
Authorization: Bearer <YOUR_TOKEN>
```

**Expected Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439018",
    "subjectId": "507f1f77bcf86cd799439017",
    "studentId": {
      "_id": "507f1f77bcf86cd799439019",
      "regNo": "2024001",
      "name": "John Doe",
      "department": "Computer Science",
      "regulation": "R2023",
      "yearLevel": 1,
      "email": "john@student.edu",
      "phone": "9876543210"
    },
    "marks": null,
    "grade": null,
    "status": "Enrolled",
    "enrolledAt": "2024-02-21T00:00:00.000Z"
  }
]
```

---

## 🔒 Error Responses

### 401 Unauthorized (No Token)
```json
{
  "message": "Access denied. No token provided."
}
```

### 401 Unauthorized (Invalid Token)
```json
{
  "message": "Invalid token"
}
```

### 403 Forbidden (Not Admin)
```json
{
  "message": "Access denied. Admin only."
}
```

### 400 Bad Request (Invalid Credentials)
```json
{
  "message": "Invalid credentials"
}
```

### 400 Bad Request (User Exists)
```json
{
  "message": "User already exists"
}
```

### 404 Not Found
```json
{
  "message": "Subject not found"
}
```

### 500 Server Error
```json
{
  "message": "Server error during login"
}
```

---

## 📝 Postman Collection

### Import this JSON into Postman:

```json
{
  "info": {
    "name": "Smart Curriculum Mapping API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:5000"
    },
    {
      "key": "token",
      "value": ""
    }
  ],
  "item": [
    {
      "name": "Authentication",
      "item": [
        {
          "name": "Login Admin",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"admin@college.edu\",\n  \"password\": \"admin123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/api/login",
              "host": ["{{baseUrl}}"],
              "path": ["api", "login"]
            }
          }
        },
        {
          "name": "Login Teacher",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"teacher@college.edu\",\n  \"password\": \"teacher123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/api/login",
              "host": ["{{baseUrl}}"],
              "path": ["api", "login"]
            }
          }
        }
      ]
    },
    {
      "name": "Regulations",
      "item": [
        {
          "name": "Get Active Regulations",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": {
              "raw": "{{baseUrl}}/api/regulations/active",
              "host": ["{{baseUrl}}"],
              "path": ["api", "regulations", "active"]
            }
          }
        }
      ]
    },
    {
      "name": "Subjects",
      "item": [
        {
          "name": "Create Subject",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"college\": \"ABC Engineering College\",\n  \"department\": \"Computer Science\",\n  \"regulation\": \"R2023\",\n  \"semester\": 1,\n  \"yearLevel\": 1,\n  \"academicYear\": \"2024-2025\",\n  \"subjectCode\": \"CS101\",\n  \"subjectName\": \"Programming Fundamentals\",\n  \"credits\": 4,\n  \"subjectType\": \"Theory\",\n  \"threshold\": 50\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/api/create-subject",
              "host": ["{{baseUrl}}"],
              "path": ["api", "create-subject"]
            }
          }
        }
      ]
    }
  ]
}
```

---

## 🧪 Testing Checklist

- [ ] Health check endpoint works
- [ ] Admin login successful
- [ ] Teacher login successful
- [ ] Invalid credentials rejected
- [ ] Token required for protected routes
- [ ] Admin can create regulations
- [ ] Teacher cannot create regulations
- [ ] Admin can set threshold
- [ ] Teacher cannot set threshold
- [ ] Subject creation works
- [ ] Subject auto-fill works
- [ ] Excel upload works
- [ ] Duplicate enrollments prevented
- [ ] Get subjects with filters works
- [ ] Enrolled students list works

---

## 💡 Tips

1. **Save Token**: After login, copy the token and use it in Authorization header
2. **Format**: Use `Bearer <token>` format
3. **Content-Type**: Set to `application/json` for JSON requests
4. **File Upload**: Use `multipart/form-data` for Excel uploads
5. **Test Order**: Follow the sequence above for best results

---

Happy Testing! 🚀
