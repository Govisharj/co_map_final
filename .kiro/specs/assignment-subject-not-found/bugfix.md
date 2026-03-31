# Bugfix Requirements Document

## Introduction

When a staff member navigates to the Upload Assignment Marks page and attempts to upload marks for a subject, the operation fails with a "Subject not found" error. This happens because the backend route queries the wrong MongoDB collection — it looks up the subject ID in the `Subject` collection, but the ID originates from a `StaffSubject` document. The frontend also fetches subject display info from the wrong endpoint. This bug prevents all assignment mark uploads from succeeding.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a staff member submits assignment marks with a valid `subjectId` (a `StaffSubject` document ID) THEN the system returns a "Subject not found" error because `Subject.findById(subjectId)` queries the wrong collection
1.2 WHEN the Upload Assignment Marks page loads with a `subjectId` THEN the system fails to display the correct subject name because it fetches from `GET /api/subjects` (the old `Subject` collection) and cannot match the ID

### Expected Behavior (Correct)

2.1 WHEN a staff member submits assignment marks with a valid `subjectId` (a `StaffSubject` document ID) THEN the system SHALL locate the subject using `StaffSubject.findById(subjectId)` and proceed with saving the marks successfully
2.2 WHEN the Upload Assignment Marks page loads with a `subjectId` THEN the system SHALL fetch subject details from `GET /api/staff-subjects/:subjectId` and display the correct subject name

### Unchanged Behavior (Regression Prevention)

3.1 WHEN a staff member uploads assignment marks with valid data and a correct `StaffSubject` ID THEN the system SHALL CONTINUE TO save the marks and return a success response
3.2 WHEN the Upload Assignment Marks page is accessed with a valid `subjectId` THEN the system SHALL CONTINUE TO render the upload form with subject information pre-populated
3.3 WHEN other routes in `assignmentRoutes.js` reference subject data THEN the system SHALL CONTINUE TO function correctly using the `StaffSubject` model
