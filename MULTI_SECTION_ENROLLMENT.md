# Multi-Section Enrollment Feature

## Overview
Staff can now enroll a single subject for multiple sections at once. Each section creates a separate StaffSubject record with its own student list, marks, and assessments.

## How It Works

### For Staff Members

#### Enrolling Multiple Sections
1. Navigate to "Enroll New Subject" from Staff Dashboard
2. Fill in subject details (department, regulation, year, semester, etc.)
3. In the "Section(s)" field, enter one or more sections:
   - Single section: `A`
   - Multiple sections: `A,B,C` or `A, B, C`
4. Click "Enroll Subject"
5. System creates separate subject records for each section

#### Example
If you enter sections as `A,B,C`:
- Creates: CS101 - Section A
- Creates: CS101 - Section B  
- Creates: CS101 - Section C

Each section appears as a separate card in "My Subjects" with its own:
- Student list
- CAT marks
- SAT marks
- Assignment marks
- End Sem marks

### In Staff Dashboard
Each enrolled subject shows:
- Subject Code and Section (e.g., "CS101 - Section A")
- Subject Name
- Regulation, Semester, Threshold
- Student count for that specific section
- Individual action buttons for each section

## Database Structure

### StaffSubject Model
Each section is a separate document:
```javascript
{
  baseSubject: ObjectId,      // Reference to admin-created base subject
  staffId: ObjectId,           // Staff who enrolled
  staffName: "Hema",
  section: "A",                // Section identifier
  subjectCode: "CS101",
  subjectName: "SQL",
  // ... other fields
}
```

### Unique Index
```javascript
{ baseSubject: 1, staffId: 1, section: 1 }
```
This allows:
- Same staff to enroll same subject with different sections ✅
- Prevents duplicate enrollment of same subject + section ❌

## API Changes

### Enrollment Endpoint
**POST** `/api/staff-subjects/enroll`

**Request Body:**
```json
{
  "baseSubjectId": "507f1f77bcf86cd799439011",
  "section": "A",
  "className": "3rd Year CSE A"
}
```

**Response:**
```json
{
  "message": "Subject enrolled successfully for section A",
  "staffSubject": { ... }
}
```

### Frontend Handling
The frontend:
1. Parses comma-separated sections
2. Trims whitespace and converts to uppercase
3. Makes parallel API calls for each section
4. Shows success message with all enrolled sections

## Benefits

1. **Efficiency**: Enroll multiple sections in one go
2. **Separation**: Each section has independent student lists and marks
3. **Flexibility**: Staff can teach same subject to different sections
4. **Clarity**: Section clearly displayed in dashboard and subject cards

## Migration

### Index Update Script
`server/scripts/updateStaffSubjectIndexes.js`
- Drops old unique index (baseSubject + staffId)
- Creates new unique index (baseSubject + staffId + section)
- Safe to run multiple times

### Running the Migration
```bash
cd server
node scripts/updateStaffSubjectIndexes.js
```

## Files Modified

### Frontend
- `client/src/pages/StaffEnrollSubject.js`
  - Changed section input to accept comma-separated values
  - Updated submit handler to create multiple enrollments
  - Updated instructions

- `client/src/pages/StaffDashboard.js`
  - Display section in subject card title
  - Show student count per section

### Backend
- `server/routes/staffSubjectRoutes.js`
  - Added section parameter validation
  - Updated duplicate check to include section
  - Updated success message

- `server/models/StaffSubject.js`
  - Updated unique index to include section

### Scripts
- `server/scripts/updateStaffSubjectIndexes.js`
  - New script to update database indexes

## Testing Scenarios

### Test Case 1: Single Section
- Input: `A`
- Result: 1 subject created for section A

### Test Case 2: Multiple Sections
- Input: `A,B,C`
- Result: 3 subjects created (A, B, C)

### Test Case 3: Whitespace Handling
- Input: `A , B , C`
- Result: 3 subjects created (A, B, C) - whitespace trimmed

### Test Case 4: Duplicate Prevention
- Enroll CS101 Section A
- Try to enroll CS101 Section A again
- Result: Error - "You have already enrolled this subject for section A"

### Test Case 5: Different Sections Allowed
- Enroll CS101 Section A
- Enroll CS101 Section B
- Result: Both succeed - different sections allowed

## Important Notes

1. Each section is completely independent
2. Student uploads are per section
3. Marks and assessments are per section
4. Same staff can teach multiple sections of same subject
5. Different staff can teach different sections of same subject
6. Section names are case-insensitive (converted to uppercase)
