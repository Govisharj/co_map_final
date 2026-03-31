# Implementation Plan

- [x] 1. Write bug condition exploration test
  - **Property 1: Fault Condition** - StaffSubject ID Returns 404 on Unfixed Code
  - **CRITICAL**: This test MUST FAIL on unfixed code — failure confirms the bug exists
  - **DO NOT attempt to fix the test or the code when it fails**
  - **NOTE**: This test encodes the expected behavior — it will validate the fix when it passes after implementation
  - **GOAL**: Surface counterexamples that demonstrate the bug exists
  - **Scoped PBT Approach**: Scope the property to the concrete failing case — a valid `StaffSubject` document ID submitted to `POST /api/upload-assignment/:subjectId`
  - Test that `POST /api/upload-assignment/:subjectId` with a valid `StaffSubject` ID returns 200 (from Fault Condition in design: `Subject.findById(subjectId)` returns null for a `StaffSubject` ID, triggering 404)
  - Also test that `GET /api/staff-subjects/:subjectId` returns the subject data that `UploadAssignment.js` should display (frontend half of the bug condition)
  - Run test on UNFIXED code
  - **EXPECTED OUTCOME**: Test FAILS with `{ message: "Subject not found" }` status 404 (this is correct — it proves the bug exists)
  - Document counterexamples found (e.g., `POST /api/upload-assignment/6650a1b2c3d4e5f6a7b8c9d0` returns 404 "Subject not found" instead of 200)
  - Mark task complete when test is written, run, and failure is documented
  - _Requirements: 1.1, 1.2_

- [x] 2. Write preservation property tests (BEFORE implementing fix)
  - **Property 2: Preservation** - Valid Upload Data Processing Unchanged
  - **IMPORTANT**: Follow observation-first methodology
  - Observe: on UNFIXED code, for a subject that IS found (isBugCondition returns false), `POST /api/upload-assignment/:subjectId` processes all Excel rows, writes `AssignmentResult` upserts, and creates an `AssignmentUpload` history record
  - Observe: uploaded + skipped always equals total rows in the file regardless of enrollment status
  - Observe: students not enrolled are skipped with the correct error message
  - Write property-based test: for all valid `StaffSubject` IDs with well-formed Excel data, `uploaded + skipped = totalRows` (from Preservation Requirements in design)
  - Write property-based test: for any mix of enrolled/not-enrolled student rows, enrollment check behavior and skipped count are unchanged
  - Verify tests PASS on UNFIXED code (confirms baseline behavior to preserve)
  - Mark task complete when tests are written, run, and passing on unfixed code
  - _Requirements: 3.1, 3.2, 3.3_

- [x] 3. Fix for "Subject not found" error on Upload Assignment Marks

  - [x] 3.1 Implement the fix in `server/routes/assignmentRoutes.js`
    - Remove `const Subject = require("../models/Subject")`
    - Add `const StaffSubject = require("../models/StaffSubject")`
    - Change `const subject = await Subject.findById(subjectId)` to `const subject = await StaffSubject.findById(subjectId)`
    - Update error message from `"Subject not found"` to `"Staff subject not found"`
    - _Bug_Condition: isBugCondition(input) where input.source = "backend" AND Subject.findById(input.subjectId) = null AND StaffSubject.findById(input.subjectId) != null_
    - _Expected_Behavior: StaffSubject.findById(subjectId) returns the document; route proceeds past 404 guard; marks are saved; response status 200_
    - _Preservation: file parsing, enrollment checks, AssignmentResult upserts, AssignmentUpload history record, and all other routes in assignmentRoutes.js remain unchanged_
    - _Requirements: 2.1, 3.1, 3.3_

  - [x] 3.2 Implement the fix in `client/src/pages/UploadAssignment.js`
    - Replace `fetchSubject` to call `GET http://localhost:5000/api/staff-subjects/${subjectId}` directly
    - Set `setSubject(res.data)` directly instead of filtering from a list
    - _Bug_Condition: isBugCondition(input) where input.source = "frontend" AND GET /api/subjects does NOT contain document with _id = subjectId_
    - _Expected_Behavior: subject name and code are displayed correctly on page load_
    - _Preservation: upload form UI, file selection, assignment number selector, and navigation behavior remain unchanged_
    - _Requirements: 2.2, 3.2_

  - [x] 3.3 Verify bug condition exploration test now passes
    - **Property 1: Expected Behavior** - StaffSubject ID Returns 200 After Fix
    - **IMPORTANT**: Re-run the SAME test from task 1 — do NOT write a new test
    - The test from task 1 encodes the expected behavior
    - When this test passes, it confirms `StaffSubject.findById` locates the subject and the upload succeeds
    - Run bug condition exploration test from step 1
    - **EXPECTED OUTCOME**: Test PASSES (confirms bug is fixed)
    - _Requirements: 2.1, 2.2_

  - [x] 3.4 Verify preservation tests still pass
    - **Property 2: Preservation** - Valid Upload Data Processing Unchanged
    - **IMPORTANT**: Re-run the SAME tests from task 2 — do NOT write new tests
    - Run preservation property tests from step 2
    - **EXPECTED OUTCOME**: Tests PASS (confirms no regressions in file parsing, enrollment checks, upserts, and upload history)
    - Confirm all tests still pass after fix (no regressions)

- [x] 4. Checkpoint — Ensure all tests pass
  - Ensure all tests pass; ask the user if questions arise
