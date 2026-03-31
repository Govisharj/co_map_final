# Staff Name Display Fix

## Problem
The "Enrolled By" column in the Admin Dashboard was showing "Staff" instead of the actual staff member's name.

## Root Cause
1. JWT tokens were not including the `name` field when users logged in
2. Existing StaffSubject records had "Staff" as the staffName value

## Solution Implemented

### 1. Updated JWT Token Generation (server.js)
Modified the login API to include the `name` field in the JWT payload:
```javascript
const token = jwt.sign(
  { 
    id: user._id,
    name: user.name || "User",  // ✅ Added name field
    email: user.email, 
    role: user.role,
    department: user.department 
  },
  JWT_SECRET,
  { expiresIn: "24h" }
);
```

### 2. Created Migration Script
Created `server/scripts/updateStaffNames.js` to update all existing StaffSubject records:
- Fetches all StaffSubject records
- Looks up the actual staff name from the Teacher collection
- Updates staffName field from "Staff" to the actual name
- Provides detailed logging of changes

### 3. Ran Migration
Executed the script successfully:
- Updated 3 staff subject enrollments
- All records now show "Hema" instead of "Staff"

## How It Works Now

### For New Enrollments
When staff members enroll in subjects:
1. They login and receive a JWT token with their name
2. The enrollment API uses `req.user.name` from the token
3. StaffSubject record is created with the actual staff name

### For Admin Dashboard
The AdminDashboard:
1. Fetches all staff subjects for the department
2. Groups them by baseSubjectId
3. Displays staff names in the "Enrolled By" column
4. Shows "No staff enrolled" if no one has enrolled yet

## Files Modified
- `server/server.js` - Updated JWT token generation
- `server/scripts/updateStaffNames.js` - New migration script

## Files Already Correct
- `server/routes/staffSubjectRoutes.js` - Already uses `req.user.name`
- `client/src/pages/AdminDashboard.js` - Already displays staff names correctly

## Testing
After running the migration:
1. Admin dashboard now shows "Hema" in the "Enrolled By" column
2. Multiple staff can enroll the same base subject
3. All staff names are displayed correctly (comma-separated if multiple)

## Important Notes
- Users who were logged in before the JWT fix need to logout and login again to get the new token with the name field
- The migration script is idempotent - it can be run multiple times safely
- Future enrollments will automatically use the correct staff name
