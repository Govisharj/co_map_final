# Assignment Subject Not Found - Bugfix Design

## Overview

The Upload Assignment Marks feature fails with a "Subject not found" error because two parts of the codebase reference the wrong data source. The backend route `POST /api/upload-assignment/:subjectId` calls `Subject.findById(subjectId)`, but the `subjectId` in the URL is a `StaffSubject` document ID — not a `Subject` document ID. Separately, the frontend `UploadAssignment.js` fetches subject display info by loading all documents from `GET /api/subjects` and filtering client-side, which also targets the wrong collection.

The fix is minimal and targeted: swap the model import on the backend and change the fetch call on the frontend. No schema changes are needed because `StaffSubject` exposes the same fields (`regulation`, `department`, `academicYear`, `yearLevel`, `semester`, `section`, `subjectCode`) that the route already reads.

## Glossary

- **Bug_Condition (C)**: The condition that triggers the bug — a `subjectId` that is a valid `StaffSubject` document ID is passed to the upload route or the page load, causing a lookup against the wrong collection
- **Property (P)**: The desired behavior — the subject is found, marks are saved, and the page displays the correct subject name
- **Preservation**: All existing upload behavior for valid data (file parsing, enrollment checks, mark upserts, upload history) must remain unchanged by the fix
- **Subject**: The old `Subject` model (`../models/Subject`) — the wrong collection being queried
- **StaffSubject**: The correct model (`../models/StaffSubject`) — the collection that holds the subject IDs used by the upload flow
- **isBugCondition**: Pseudocode predicate that returns true when the bug manifests

## Bug Details

### Fault Condition

The bug manifests in two places:

1. In `server/routes/assignmentRoutes.js`, `Subject.findById(subjectId)` is called with an ID that belongs to a `StaffSubject` document. MongoDB returns `null`, triggering the 404 response.
2. In `client/src/pages/UploadAssignment.js`, `GET /api/subjects` returns documents from the `Subject` collection. `res.data.find(s => s._id === subjectId)` never matches because the ID is from `StaffSubject`, so `subject` stays `null` and the page shows no subject info.

**Formal Specification:**
```
FUNCTION isBugCondition(input)
  INPUT: input — { subjectId: string, source: "backend" | "frontend" }
  OUTPUT: boolean

  IF input.source = "backend" THEN
    RETURN Subject.findById(input.subjectId) = null
           AND StaffSubject.findById(input.subjectId) != null
  END IF

  IF input.source = "frontend" THEN
    RETURN GET /api/subjects does NOT contain document with _id = input.subjectId
           AND GET /api/staff-subjects/:subjectId DOES return a document
  END IF
END FUNCTION
```

### Examples

- Staff submits marks for `subjectId = "6650a1b2c3d4e5f6a7b8c9d0"` (a `StaffSubject` ID) → backend returns 404 "Subject not found" because `Subject` collection has no such document
- Upload Assignment Marks page loads with the same `subjectId` → subject name and code display as blank because `GET /api/subjects` returns no matching document
- Staff submits marks for a `subjectId` that genuinely does not exist in either collection → should still return 404 (edge case: fix must not mask truly missing subjects)

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- File parsing logic (XLSX reading, row iteration, register number extraction, marks validation) must remain exactly as-is
- Enrollment check (`Enrollment.findOne({ subjectId, studentId })`) must continue to work unchanged
- `AssignmentResult.findOneAndUpdate` upsert logic must remain unchanged; only the source of `subject.*` field values changes (same field names, different model)
- `AssignmentUpload.create` history record must continue to be written with the same fields
- `GET /api/assignment-marks/:subjectId` and `GET /api/assignment-uploads/:subjectId` routes are unaffected
- The upload form UI, file selection, assignment number selector, and navigation behavior must remain unchanged

**Scope:**
All inputs that do NOT involve a `subjectId` lookup against the wrong collection are completely unaffected. This includes:
- Student lookup by `regNo`
- Enrollment validation
- Marks range validation
- File format handling
- Other routes in `assignmentRoutes.js`

## Hypothesized Root Cause

1. **Wrong model import on the backend**: `assignmentRoutes.js` imports `Subject` instead of `StaffSubject`. The upload flow was likely written before the data model was migrated from `Subject` to `StaffSubject`, or the import was never updated after the migration.

2. **Wrong API endpoint on the frontend**: `UploadAssignment.js` calls `GET /api/subjects` (the old subjects list endpoint) instead of `GET /api/staff-subjects/:subjectId`. This is the same root cause pattern — the frontend was not updated when the data source changed.

3. **No runtime error on the frontend**: Because `Array.find` returns `undefined` silently, the frontend shows blank subject info rather than an error, making this half of the bug easy to miss.

## Correctness Properties

Property 1: Fault Condition - StaffSubject Lookup Succeeds

_For any_ request where `subjectId` is a valid `StaffSubject` document ID (isBugCondition returns true), the fixed `POST /api/upload-assignment/:subjectId` route SHALL locate the subject via `StaffSubject.findById(subjectId)`, proceed past the 404 guard, and return a successful upload response with `uploaded > 0` for valid student data.

**Validates: Requirements 2.1, 2.2**

Property 2: Preservation - Existing Upload Behavior Unchanged

_For any_ request where the subject IS found (isBugCondition returns false — i.e., the subject exists in `StaffSubject`), the fixed route SHALL produce the same marks-saving behavior, enrollment checks, and upload history records as the original route would have produced had it used the correct model, preserving all data processing logic.

**Validates: Requirements 3.1, 3.2, 3.3**

## Fix Implementation

### Changes Required

**File 1**: `server/routes/assignmentRoutes.js`

**Specific Changes**:
1. **Remove wrong import**: Delete `const Subject = require("../models/Subject");`
2. **Add correct import**: Add `const StaffSubject = require("../models/StaffSubject");`
3. **Fix lookup call**: Change `const subject = await Subject.findById(subjectId);` → `const subject = await StaffSubject.findById(subjectId);`
4. **Update error message**: Change `"Subject not found"` → `"Staff subject not found"` (aligns message with the actual collection being queried)
5. **No other changes needed**: All `subject.regulation`, `subject.department`, `subject.academicYear`, `subject.yearLevel`, `subject.semester`, `subject.section`, `subject.subjectCode` references remain valid because `StaffSubject` has the same fields

---

**File 2**: `client/src/pages/UploadAssignment.js`

**Specific Changes**:
1. **Replace `fetchSubject` implementation**: Change from fetching all subjects and filtering to a direct lookup:
   - Old: `GET http://localhost:5000/api/subjects` + `res.data.find(s => s._id === subjectId)`
   - New: `GET http://localhost:5000/api/staff-subjects/${subjectId}`
   - Set `setSubject(res.data)` directly (no `.find()` needed)

## Testing Strategy

### Validation Approach

The testing strategy follows a two-phase approach: first, surface counterexamples that demonstrate the bug on unfixed code, then verify the fix works correctly and preserves existing behavior.

### Exploratory Fault Condition Checking

**Goal**: Surface counterexamples that demonstrate the bug BEFORE implementing the fix. Confirm or refute the root cause analysis. If we refute, we will need to re-hypothesize.

**Test Plan**: Write tests that call the upload route with a valid `StaffSubject` ID and assert a successful response. Run these tests on the UNFIXED code to observe the 404 failure and confirm the root cause.

**Test Cases**:
1. **Backend lookup test**: POST to `/api/upload-assignment/:subjectId` with a valid `StaffSubject` ID and a well-formed Excel file — expect 200, but unfixed code returns 404 "Subject not found" (will fail on unfixed code)
2. **Frontend fetch test**: Render `UploadAssignment` with a valid `StaffSubject` ID — expect subject name/code to be displayed, but unfixed code shows blank (will fail on unfixed code)
3. **Truly missing subject test**: POST with a non-existent ID — expect 404 regardless of fix (should fail on both unfixed and fixed code, confirming the guard still works)

**Expected Counterexamples**:
- Upload route returns `{ message: "Subject not found" }` with status 404 for a valid `StaffSubject` ID
- Possible causes: `Subject.findById` queries wrong collection, ID mismatch between `Subject` and `StaffSubject` collections

### Fix Checking

**Goal**: Verify that for all inputs where the bug condition holds, the fixed function produces the expected behavior.

**Pseudocode:**
```
FOR ALL input WHERE isBugCondition(input) DO
  result := uploadRoute_fixed(input)
  ASSERT result.status = 200
  ASSERT result.body.uploaded >= 0
  ASSERT result.body.message CONTAINS "successfully"
END FOR
```

### Preservation Checking

**Goal**: Verify that for all inputs where the bug condition does NOT hold, the fixed function produces the same result as the original function.

**Pseudocode:**
```
FOR ALL input WHERE NOT isBugCondition(input) DO
  ASSERT uploadRoute_original(input) = uploadRoute_fixed(input)
END FOR
```

**Testing Approach**: Property-based testing is recommended for preservation checking because:
- It generates many test cases automatically across the input domain
- It catches edge cases that manual unit tests might miss
- It provides strong guarantees that behavior is unchanged for all non-buggy inputs

**Test Plan**: Observe behavior on UNFIXED code first for valid uploads (file parsing, enrollment checks, mark upserts), then write property-based tests capturing that behavior.

**Test Cases**:
1. **Marks processing preservation**: Verify that for a found subject, all rows in the Excel file are processed identically (same uploaded/skipped counts, same `AssignmentResult` documents) before and after the fix
2. **Upload history preservation**: Verify that `AssignmentUpload` records are created with the same field values after the fix
3. **Enrollment check preservation**: Verify that students not enrolled are still skipped with the correct error message after the fix
4. **Other routes preservation**: Verify `GET /api/assignment-marks/:subjectId` and `GET /api/assignment-uploads/:subjectId` return the same results after the fix

### Unit Tests

- Test that the upload route returns 200 and saves marks when given a valid `StaffSubject` ID
- Test that the upload route still returns 404 when given a non-existent ID
- Test that `fetchSubject` in `UploadAssignment.js` calls `GET /api/staff-subjects/:subjectId` and sets subject state correctly
- Test edge case: `subjectId` exists in `Subject` but not `StaffSubject` — should return 404 after fix

### Property-Based Tests

- Generate random valid `StaffSubject` IDs with well-formed Excel data and verify all rows are processed correctly
- Generate random sets of student rows (mix of enrolled/not-enrolled) and verify uploaded + skipped always equals total rows
- Generate random non-number-key inputs (mouse events, other interactions) and verify UI behavior is unchanged

### Integration Tests

- Full flow: staff logs in → navigates to Upload Assignment Marks → page displays correct subject name → uploads file → marks saved → redirected to dashboard
- Verify `AssignmentResult` documents in the database contain correct `regulation`, `department`, `academicYear`, `yearLevel`, `semester`, `section` values sourced from `StaffSubject`
- Verify upload history record is created with correct metadata after a successful upload
