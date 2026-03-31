# System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT SIDE                          │
│                     (React Application)                      │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │    Login     │  │  Dashboard   │  │ Regulations  │     │
│  │    Page      │  │    Page      │  │    Page      │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│  ┌──────────────┐  ┌──────────────────────────────────┐   │
│  │   Upload     │  │      Navbar Component            │   │
│  │  Students    │  │  (Navigation & User Info)        │   │
│  └──────────────┘  └──────────────────────────────────┘   │
│                                                              │
│                    ↕ HTTP/HTTPS (Axios)                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                         SERVER SIDE                          │
│                    (Express.js Backend)                      │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Authentication Middleware                │  │
│  │         (JWT Verification & Role Check)              │  │
│  └──────────────────────────────────────────────────────┘  │
│                              ↓                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Subject    │  │  Regulation  │  │   Student    │     │
│  │   Routes     │  │   Routes     │  │   Routes     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                              ↓                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Business Logic Layer                     │  │
│  │    (Controllers & Data Processing)                   │  │
│  └──────────────────────────────────────────────────────┘  │
│                              ↓                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Mongoose Models                          │  │
│  │  (Teacher, Student, Subject, Regulation, Enrollment) │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│                    ↕ MongoDB Driver                          │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER                          │
│                    (MongoDB Database)                        │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  teachers    │  │  students    │  │  subjects    │     │
│  │ collection   │  │ collection   │  │ collection   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐                        │
│  │ regulations  │  │ enrollments  │                        │
│  │ collection   │  │ collection   │                        │
│  └──────────────┘  └──────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 Data Flow

### 1. Authentication Flow

```
User Login
    ↓
[Login Page] → POST /api/login → [Server]
    ↓                               ↓
Email/Password              Verify Credentials
    ↓                               ↓
                            Hash Password Check
                                    ↓
                            Generate JWT Token
                                    ↓
                            Return Token + User Info
                                    ↓
[Store in localStorage] ← Response
    ↓
Navigate to Dashboard
```

### 2. Subject Creation Flow

```
Admin/Teacher
    ↓
[Dashboard Form]
    ↓
Fill Subject Details
    ↓
Submit Form
    ↓
POST /api/create-subject
    ↓
[Auth Middleware] → Verify JWT Token
    ↓
[Subject Route Handler]
    ↓
Check if Subject Exists
    ↓
├─ Exists → Update Subject
│   ↓
│   Save to Database
│
└─ Not Exists → Create New Subject
    ↓
    Save to Database
    ↓
Return Subject ID
    ↓
Navigate to Upload Page
```

### 3. Student Upload Flow

```
Teacher/Admin
    ↓
[Upload Page]
    ↓
Select Excel File
    ↓
Click Upload
    ↓
POST /api/upload-students/:subjectId
    ↓
[Multer Middleware] → Process File Upload
    ↓
[XLSX Parser] → Convert to JSON
    ↓
For Each Student:
    ↓
    ├─ Check if Student Exists
    │   ↓
    │   ├─ Exists → Use Existing
    │   └─ Not Exists → Create New
    ↓
    Check if Already Enrolled
    ↓
    ├─ Not Enrolled → Create Enrollment
    └─ Already Enrolled → Skip
    ↓
Return Statistics (enrolled/skipped)
    ↓
Show Success Message
```

### 4. Regulation Management Flow (Admin Only)

```
Admin User
    ↓
[Regulations Page]
    ↓
Click "Add New Regulation"
    ↓
Fill Regulation Form
    ↓
Submit
    ↓
POST /api/regulations
    ↓
[Auth Middleware] → Verify JWT
    ↓
[isAdmin Middleware] → Check Role
    ↓
[Regulation Route Handler]
    ↓
Create Regulation
    ↓
Save to Database
    ↓
Return Success
    ↓
Refresh Regulations List
```

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Security Layers                         │
│                                                              │
│  Layer 1: Frontend Route Protection                         │
│  ┌────────────────────────────────────────────────────┐    │
│  │  ProtectedRoute Component                          │    │
│  │  - Check localStorage for token                    │    │
│  │  - Verify user role for admin routes              │    │
│  │  - Redirect to login if unauthorized               │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  Layer 2: API Authentication                                │
│  ┌────────────────────────────────────────────────────┐    │
│  │  verifyToken Middleware                            │    │
│  │  - Extract JWT from Authorization header           │    │
│  │  - Verify token signature                          │    │
│  │  - Check token expiration                          │    │
│  │  - Attach user info to request                     │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  Layer 3: Role-Based Authorization                          │
│  ┌────────────────────────────────────────────────────┐    │
│  │  isAdmin Middleware                                │    │
│  │  - Check user.role === "admin"                     │    │
│  │  - Deny access if not admin                        │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  Layer 4: Password Security                                 │
│  ┌────────────────────────────────────────────────────┐    │
│  │  Bcrypt Hashing                                    │    │
│  │  - Hash passwords with 10 rounds                   │    │
│  │  - Compare hashed passwords on login               │    │
│  │  - Never store plain text passwords                │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  Layer 5: Database Security                                 │
│  ┌────────────────────────────────────────────────────┐    │
│  │  Mongoose Schema Validation                        │    │
│  │  - Required field validation                       │    │
│  │  - Unique constraints                              │    │
│  │  - Data type validation                            │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## 📊 Database Schema Relationships

```
┌─────────────────┐
│    teachers     │
│─────────────────│
│ _id (PK)        │
│ name            │
│ email (unique)  │
│ password (hash) │
│ role            │
│ department      │
│ employeeId      │
└─────────────────┘
        │
        │ createdBy (FK)
        ↓
┌─────────────────┐
│    subjects     │
│─────────────────│
│ _id (PK)        │
│ college         │
│ department      │
│ regulation      │───────┐
│ semester        │       │
│ yearLevel       │       │
│ academicYear    │       │
│ subjectCode     │       │
│ subjectName     │       │
│ credits         │       │
│ subjectType     │       │
│ threshold       │       │
│ createdBy (FK)  │       │
└─────────────────┘       │
        │                 │
        │ subjectId (FK)  │
        ↓                 │
┌─────────────────┐       │
│  enrollments    │       │
│─────────────────│       │
│ _id (PK)        │       │
│ subjectId (FK)  │       │
│ studentId (FK)  │       │
│ marks           │       │
│ grade           │       │
│ status          │       │
└─────────────────┘       │
        │                 │
        │ studentId (FK)  │
        ↓                 │
┌─────────────────┐       │
│    students     │       │
│─────────────────│       │
│ _id (PK)        │       │
│ regNo (unique)  │       │
│ name            │       │
│ department      │       │
│ regulation      │───────┘
│ yearLevel       │
│ email           │
│ phone           │
└─────────────────┘
        │
        │ regulation
        ↓
┌─────────────────┐
│  regulations    │
│─────────────────│
│ _id (PK)        │
│ code (unique)   │
│ name            │
│ startYear       │
│ endYear         │
│ department      │
│ description     │
│ isActive        │
└─────────────────┘
```

## 🎯 Component Hierarchy

```
App
├── BrowserRouter
    ├── Routes
        ├── Route "/" → Login
        │   └── Login Component
        │       ├── Login Form
        │       ├── Email Input
        │       ├── Password Input
        │       └── Submit Button
        │
        ├── Route "/dashboard" → Dashboard (Protected)
        │   ├── Navbar
        │   └── Dashboard Component
        │       ├── Dashboard Header
        │       ├── Subject Form
        │       │   ├── College Input
        │       │   ├── Department Input
        │       │   ├── Regulation Select
        │       │   ├── Academic Year Input
        │       │   ├── Semester Select
        │       │   ├── Year Level Select
        │       │   ├── Subject Code Input
        │       │   ├── Subject Name Input
        │       │   ├── Credits Input
        │       │   ├── Subject Type Select
        │       │   └── Threshold Input (Admin Only)
        │       └── Submit Button
        │
        ├── Route "/upload/:subjectId" → UploadStudents (Protected)
        │   ├── Navbar
        │   └── UploadStudents Component
        │       ├── Upload Header
        │       ├── File Upload Area
        │       ├── File Info Display
        │       ├── Upload Button
        │       └── Instructions
        │
        └── Route "/regulations" → Regulations (Admin Only)
            ├── Navbar
            └── Regulations Component
                ├── Regulations Header
                ├── Add Button
                ├── Regulation Form (Conditional)
                │   ├── Code Input
                │   ├── Name Input
                │   ├── Start Year Input
                │   ├── End Year Input
                │   ├── Department Input
                │   └── Description Input
                └── Regulations Grid
                    └── Regulation Cards
```

## 🔄 State Management

```
┌─────────────────────────────────────────────────────────────┐
│                    Client-Side State                         │
│                                                              │
│  localStorage                                               │
│  ├── token (JWT)                                            │
│  └── user (JSON)                                            │
│      ├── id                                                 │
│      ├── name                                               │
│      ├── email                                              │
│      ├── role                                               │
│      └── department                                         │
│                                                              │
│  Component State (useState)                                 │
│  ├── Login                                                  │
│  │   ├── email                                              │
│  │   ├── password                                           │
│  │   ├── loading                                            │
│  │   └── error                                              │
│  │                                                           │
│  ├── Dashboard                                              │
│  │   ├── form (object with all fields)                     │
│  │   └── regulations (array)                               │
│  │                                                           │
│  ├── UploadStudents                                         │
│  │   ├── file                                               │
│  │   └── uploading                                          │
│  │                                                           │
│  └── Regulations                                            │
│      ├── regulations (array)                                │
│      ├── showForm (boolean)                                 │
│      └── form (object)                                      │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Request/Response Flow

### Example: Creating a Subject

```
1. User fills form in Dashboard
   ↓
2. Form data collected in state
   {
     college: "ABC College",
     department: "Computer Science",
     regulation: "R2023",
     semester: 1,
     yearLevel: 1,
     academicYear: "2024-2025",
     subjectCode: "CS101",
     subjectName: "Programming",
     credits: 4,
     subjectType: "Theory",
     threshold: 50
   }
   ↓
3. Submit button clicked
   ↓
4. Axios POST request
   URL: http://localhost:5000/api/create-subject
   Headers: {
     Authorization: "Bearer <JWT_TOKEN>",
     Content-Type: "application/json"
   }
   Body: <form data>
   ↓
5. Server receives request
   ↓
6. verifyToken middleware
   - Extracts token
   - Verifies signature
   - Attaches user to req.user
   ↓
7. Route handler executes
   - Checks if subject exists
   - Creates or updates subject
   - Saves to MongoDB
   ↓
8. Response sent back
   {
     _id: "507f1f77bcf86cd799439011",
     college: "ABC College",
     ...
   }
   ↓
9. Client receives response
   ↓
10. Navigate to upload page with subject ID
```

## 📦 Module Dependencies

```
Server Dependencies
├── express (Web framework)
├── mongoose (MongoDB ODM)
├── bcryptjs (Password hashing)
├── jsonwebtoken (JWT auth)
├── multer (File uploads)
├── xlsx (Excel processing)
├── cors (Cross-origin)
└── dotenv (Environment vars)

Client Dependencies
├── react (UI library)
├── react-dom (React renderer)
├── react-router-dom (Routing)
├── axios (HTTP client)
└── react-scripts (Build tools)
```

## 🎨 Styling Architecture

```
Global Styles (index.css)
├── Reset styles
├── Base typography
├── Utility classes
└── Scrollbar styling

Component Styles
├── Login.css
│   ├── Container layout
│   ├── Card styling
│   ├── Form elements
│   └── Button styles
│
├── Dashboard.css
│   ├── Container layout
│   ├── Header styling
│   ├── Form grid
│   └── Input styling
│
├── Navbar.css
│   ├── Navigation bar
│   ├── Brand styling
│   └── Button styles
│
├── Regulations.css
│   ├── Header layout
│   ├── Card grid
│   └── Status badges
│
└── UploadStudents.css
    ├── Upload area
    ├── File info
    └── Instructions
```

---

This architecture provides a scalable, secure, and maintainable foundation for the Smart Curriculum Mapping System.
