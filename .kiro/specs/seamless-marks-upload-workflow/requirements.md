# Seamless Marks Upload Workflow - Requirements

## Overview
Fix all workflow interruptions in the staff marks upload process to create a seamless experience from CO mapping to marks display across CAT, SAT, and EndSem assessments.

## User Stories

### US1: Staff CAT Marks Workflow
**As a staff member**, I want to upload CAT marks and see immediate results so that I can verify the upload without navigating between pages.

**Acceptance Criteria:**
- After creating CAT CO mapping, I can upload an Excel marksheet
- The uploaded marks list appears immediately below the upload area on the same page
- The marks are automatically updated in the View Marks page CAT section
- No authentication errors interrupt the workflow
- Upload works for both CAT 1 and CAT 2

### US2: Staff SAT Marks Workflow  
**As a staff member**, I want to upload SAT marks and see immediate results so that I can verify the upload without navigating between pages.

**Acceptance Criteria:**
- After creating SAT CO mapping, I can upload an Excel marksheet
- The uploaded marks list appears immediately below the upload area on the same page
- The marks are automatically updated in the View Marks page SAT section
- No authentication errors interrupt the workflow

### US3: Staff EndSem Marks Workflow
**As a staff member**, I want to upload EndSem marks and see immediate results so that I can verify the upload without navigating between pages.

**Acceptance Criteria:**
- After creating EndSem CO mapping, I can upload an Excel marksheet
- The uploaded marks list appears immediately below the upload area on the same page
- The marks are automatically updated in the View Marks page EndSem section
- No authentication errors interrupt the workflow
- Handles the complex 20-question structure (Part A, B, C)

### US4: Unified View Marks Display
**As a staff member**, I want all uploaded marks to appear correctly in the View Marks page so that I can see a complete overview of student performance.

**Acceptance Criteria:**
- CAT marks appear in the CAT 1 and CAT 2 columns (currently showing "-")
- SAT marks appear in the SAT column (currently showing "-")
- EndSem marks appear in the End Sem column (currently showing "-" despite successful upload)
- Total calculation includes all uploaded assessments
- Data refreshes automatically after uploads
- **CRITICAL**: View Marks page is NOT updating despite successful uploads

### US5: Error-Free Authentication
**As a staff member**, I want the upload process to work without authentication errors so that my workflow is not interrupted.

**Acceptance Criteria:**
- All upload endpoints work with proper authentication
- No "0 students processed" errors due to auth issues
- Consistent authentication across all assessment types
- Clear error messages if authentication fails

## Technical Requirements

### TR1: Upload Page Integration
- Each upload page (CAT, SAT, EndSem) shows uploaded marks immediately after successful upload
- Marks table appears below the upload area with proper formatting
- Real-time feedback during upload process

### TR2: View Marks Integration
- All assessment types populate their respective columns
- Automatic refresh after uploads
- Consistent data structure across assessment types

### TR3: Authentication Consistency
- All endpoints use consistent authentication middleware
- Proper error handling for expired tokens
- Seamless token refresh if needed

### TR4: Data Structure Alignment
- CAT marks: 11 questions structure
- SAT marks: Standard structure
- EndSem marks: 20 questions (Part A: 5×2, Part B: 5×6, Part C: 10×12 either/or)
- Consistent student identification across all types

## Excel Format Requirements

### CAT Excel Format
```
Register No | Student Name | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 | Q11 | Total
```

### SAT Excel Format
```
Register No | Student Name | [SAT specific columns] | Total
```

### EndSem Excel Format
```
Register No | Student Name | A1 | A2 | A3 | A4 | A5 | B6 | B7 | B8 | B9 | B10 | C11A | C11B | ... | C20A | C20B | Total
```

## Critical Issues Identified

### Issue 1: View Marks Page Not Updating
- **Current Problem**: EndSem marks uploaded successfully (98, 97, etc.) but View Marks shows "-"
- **Root Cause**: Data structure mismatch between upload and display systems
- **Impact**: Staff cannot verify uploaded marks, workflow broken

### Issue 2: Missing Marks Display on Upload Pages
- **Current Problem**: After upload, marks don't appear on the same page
- **Root Cause**: Upload pages don't fetch and display uploaded marks
- **Impact**: No immediate verification of upload success

### Issue 3: Authentication Interruptions
- **Current Problem**: "0 students processed" errors due to auth failures
- **Root Cause**: Inconsistent authentication middleware
- **Impact**: Upload workflow fails completely

## Success Metrics
- Zero authentication errors during upload workflow
- 100% of uploaded marks appear in View Marks page
- Immediate visibility of uploaded marks on upload pages
- Seamless workflow from CO mapping to marks verification

## Priority
**High** - This addresses core workflow interruptions that prevent staff from efficiently managing assessments.

## Dependencies
- Existing CO mapping functionality
- Student enrollment system
- Authentication system
- Excel parsing capabilities

## Notes
- Must maintain backward compatibility with existing data
- Should work across all assessment types consistently
- Error handling should be user-friendly and actionable