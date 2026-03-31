# New Subject Database Structure

## Overview

The subject database has been restructured into **TWO separate collections** to avoid duplication and confusion:

1. **BaseSubjects** - Master subjects created by Admin (regulation-wise)
2. **StaffSubjects** - Staff enrollments linking to base subjects

---

## 1. BaseSubjects Collection (Admin Side)

### Purpose
- Master data for all subjects in the department
- Created and managed by Admin/HOD only
- Organized by regulation (R2017, R2021, R2023, etc.)
- Contains threshold values set by admin

### Schema
```javascript
{
  department: String,        // CSE, ECE, MECH, etc.
  regulation: String,        // R2017, R2021, R2023
  academicYear: String,      // 2024-2025
  semester: Number,          // 1-8
  yearLevel: Number,         // 1-4
  subjectCode: String,       // CS201, MA101
  subjectName: String,       // Data Structures, Calculus
  credits: Number,           // 3, 4
  subjectType: String,       // Theory, Lab, Project
  threshold: Number,         // 50 (pass percentage)
  section: String,           // A, B, C
  createdBy: ObjectId,       // Admin who created it
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Unique Index
- `department + regulation + subjectCode + academicYear + semester + section`
- Prevents duplicate base subjects

### Admin Operations
- ✅ Create base subjects
- ✅ Set/update thresholds
- ✅ View all base subjects
- ✅ Deactivate subjects
- ✅ Filter by regulation, department, year

---

## 2. StaffSubjects Collection (Staff Side)

### Purpose
- Staff enrollment records
- Links staff to base subjects they are teaching
- Tracks student count and class info
- Threshold is read-only (copied from base subject)

### Schema
```javascript
{
  baseSubject: ObjectId,     // Reference to BaseSubject
  staffId: ObjectId,         // Staff who enrolled
  staffName: String,
  staffEmail: String,
  
  // Denormalized fields for quick access
  department: String,
  regulation: String,
  academicYear: String,
  semester: Number,
  yearLevel: Number,
  subjectCode: String,
  subjectName: String,
  credits: Number,
  subjectType: String,
  threshold: Number,         // READ-ONLY from base subject
  section: String,
  
  // Staff-specific fields
  className: String,         // "3rd Year CSE A"
  studentCount: Number,
  isActive: Boolean,
  enrolledAt: Date,
  updatedAt: Date
}
```

### Unique Index
- `baseSubject + staffId`
- Same staff cannot enroll same base subject twice

### Staff Operations
- ✅ View available base subjects (created by admin)
- ✅ Enroll subjects they will teach
- ✅ View their enrolled subjects
- ✅ Upload students for their subjects
- ✅ Upload marks for their subjects
- ❌ Cannot modify threshold (read-only)
- ✅ Unenroll subjects

---

## Key Benefits

### 1. No Duplication
- Admin creates base subject once
- Multiple staff can enroll the same base subject
- No duplicate subject entries

### 2. Clear Separation
- Admin side: Master data management
- Staff side: Teaching assignments

### 3. Regulation-Based Organization
- All subjects organized by regulation
- Different COs for different regulations
- Easy to filter and manage

### 4. Threshold Control
- Only admin can set thresholds
- Staff see threshold as read-only
- Consistent across all enrollments

### 5. Cross-Department Support
- Math/Physics staff can enroll subjects in CSE/ECE departments
- Base subject shows which department it belongs to
- Staff enrollment tracks who is teaching it

---

## API Endpoints

### Admin Endpoints (BaseSubjects)

```
POST   /api/base-subjects                    - Create base subject
GET    /api/base-subjects                    - Get all base subjects (admin only)
GET    /api/base-subjects/for-enrollment     - Get base subjects for staff enrollment
PUT    /api/base-subjects/:id                - Update base subject
DELETE /api/base-subjects/:id                - Deactivate base subject
```

### Staff Endpoints (StaffSubjects)

```
POST   /api/staff-subjects/enroll            - Enroll a base subject
GET    /api/staff-subjects/my-subjects       - Get staff's enrolled subjects
GET    /api/staff-subjects/:id               - Get single staff subject
GET    /api/staff-subjects                   - Get all staff subjects (admin only)
PUT    /api/staff-subjects/:id               - Update staff subject
DELETE /api/staff-subjects/:id               - Unenroll subject
```

---

## Workflow

### Admin Workflow
1. Admin logs in
2. Goes to "Create Subjects" page
3. Creates base subjects for department (regulation-wise)
4. Sets threshold for each subject
5. Base subjects are now available for staff enrollment

### Staff Workflow
1. Staff logs in
2. Goes to "Enroll Subject" page
3. Selects filters: Department, Regulation, Academic Year
4. Sees list of base subjects created by admin
5. Clicks "Enroll" on subjects they will teach
6. Subject appears in their dashboard
7. Can upload students and marks for enrolled subjects

### Example Scenario

**Admin creates:**
- Subject: CS201 - Data Structures
- Regulation: R2023
- Department: CSE
- Threshold: 50%
- Section: A

**Staff 1 (CSE) enrolls:**
- Enrolls CS201 for teaching
- Uploads students for Section A
- Uploads marks

**Staff 2 (Math dept) enrolls:**
- Can also enroll CS201 if teaching it
- Separate enrollment record
- Own student list and marks

**Result:**
- 1 BaseSubject (CS201)
- 2 StaffSubjects (Staff 1 and Staff 2)
- No duplication, clear tracking

---

## Migration

To migrate existing data to new structure:

```bash
cd server
node scripts/migrateToNewSubjectStructure.js
```

This will:
- Convert admin-created subjects to BaseSubjects
- Convert staff-enrolled subjects to StaffSubjects
- Link staff enrollments to base subjects
- Preserve all existing data

---

## Database Collections Summary

| Collection | Purpose | Created By | Contains |
|------------|---------|------------|----------|
| BaseSubjects | Master subject data | Admin | Subject details, threshold |
| StaffSubjects | Teaching assignments | Staff | Enrollment, student count |
| Students | Student lists | Staff | Student data per subject |
| Assessments | CAT marks | Staff | Marks, attendance |
| SATMarks | SAT marks | Staff | SAT results |
| Assignments | Assignment marks | Staff | Assignment scores |
| EndSemResults | End sem marks | Staff | Final exam results |
| COMapping | CO mappings | Staff | Question-CO mapping |

---

## Important Notes

1. **Regulation is Key**: Everything is organized by regulation
2. **Threshold is Admin-Only**: Staff cannot modify threshold
3. **No Duplication**: One base subject, multiple staff enrollments
4. **Cross-Department**: Staff from any department can enroll any subject
5. **Soft Deletes**: Use `isActive` flag instead of hard deletes
6. **Denormalization**: StaffSubjects copy data for performance
7. **References**: StaffSubjects reference BaseSubjects via `baseSubject` field

---

## Frontend Updates Needed

### Admin Pages
- Update "Create Subjects" to use `/api/base-subjects`
- Update "View All Subjects" to show base subjects
- Show which staff enrolled each base subject

### Staff Pages
- Update "Enroll Subject" to:
  1. Fetch base subjects from `/api/base-subjects/for-enrollment`
  2. Show filters: Department, Regulation, Academic Year
  3. Display available base subjects
  4. Enroll using `/api/staff-subjects/enroll`
- Update "My Subjects" to use `/api/staff-subjects/my-subjects`
- Update all subject-related operations to use StaffSubject ID

---

## Testing

1. **Admin creates base subject**
   - POST /api/base-subjects
   - Verify it appears in base subjects list

2. **Staff enrolls subject**
   - GET /api/base-subjects/for-enrollment
   - POST /api/staff-subjects/enroll
   - Verify it appears in staff's subjects

3. **Multiple staff enroll same subject**
   - Staff 1 enrolls CS201
   - Staff 2 enrolls CS201
   - Verify 2 separate StaffSubject records
   - Verify both reference same BaseSubject

4. **Threshold is read-only for staff**
   - Staff tries to modify threshold
   - Should fail or be ignored
   - Only admin can update via BaseSubject

---

## Conclusion

This new structure provides:
- ✅ Clear separation of concerns
- ✅ No duplication
- ✅ Regulation-based organization
- ✅ Admin control over thresholds
- ✅ Cross-department support
- ✅ Scalable and maintainable
