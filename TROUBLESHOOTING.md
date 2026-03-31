# 🔧 Troubleshooting Guide

## Issue: Empty/Blank Dashboard Pages

### Quick Fixes:

#### 1. **Clear Browser Cache & LocalStorage**
```javascript
// Open browser console (F12) and run:
localStorage.clear();
// Then refresh the page
```

#### 2. **Check Browser Console for Errors**
- Press **F12** to open Developer Tools
- Go to **Console** tab
- Look for red error messages
- Share the errors if you see any

#### 3. **Verify You're Logged In**
```javascript
// In browser console, check:
console.log(localStorage.getItem('user'));
console.log(localStorage.getItem('token'));
// Should show user data and token
```

#### 4. **Check Network Tab**
- Press **F12**
- Go to **Network** tab
- Refresh the page
- Look for failed requests (red)
- Check if API calls are being made

#### 5. **Restart Both Servers**
```bash
# Stop both terminals (Ctrl+C)

# Terminal 1 - Backend
cd server
npm start

# Terminal 2 - Frontend  
cd client
npm start
```

---

## Common Issues:

### Issue 1: "Cannot GET /admin-dashboard"
**Solution**: Make sure React app is running on port 3000
```bash
cd client
npm start
```

### Issue 2: Blank Page After Login
**Cause**: Route mismatch or component error

**Solution**:
1. Check browser console for errors
2. Verify user role in localStorage
3. Clear cache and login again

### Issue 3: Dashboard Shows But No Data
**Cause**: API calls failing

**Solution**:
1. Check server is running on port 5000
2. Check server console for errors
3. Verify token is valid

---

## Debug Steps:

### Step 1: Check if Components Load
Add this to AdminDashboard.js or StaffDashboard.js at the top:
```javascript
console.log("Dashboard loaded!");
console.log("User:", user);
console.log("Token:", token);
```

### Step 2: Check API Calls
Look in browser Network tab:
- Should see calls to `/api/subjects`, `/api/regulations`
- Check response status (should be 200)
- Check response data

### Step 3: Check Routes
In browser console:
```javascript
// Check current route
console.log(window.location.pathname);

// Check if user data exists
console.log(JSON.parse(localStorage.getItem('user')));
```

---

## Quick Test:

### Test Admin Login:
1. Go to http://localhost:3000
2. Click "Admin" card
3. Login: `hod.cse@ssn.edu.in` / `admin123`
4. Should redirect to `/admin-dashboard`
5. Should see stats cards and quick actions

### Test Staff Login:
1. Go to http://localhost:3000
2. Click "Staff" card
3. Login: `emp001@ssn.edu.in` / `staff123`
4. Should redirect to `/staff-dashboard`
5. Should see enroll form and subjects

---

## If Still Not Working:

### 1. Check File Structure
```bash
client/src/pages/
├── LandingPage.js
├── Login.js
├── AdminDashboard.js
├── StaffDashboard.js
├── UploadStudents.js
├── UploadAssessments.js
└── Regulations.js
```

### 2. Verify Imports in App.js
All pages should be imported correctly.

### 3. Check for Syntax Errors
```bash
cd client
npm start
# Look for compilation errors
```

### 4. Nuclear Option - Reinstall
```bash
# Client
cd client
rm -rf node_modules package-lock.json
npm install
npm start

# Server
cd server
rm -rf node_modules package-lock.json
npm install
npm start
```

---

## What to Share for Help:

1. **Browser Console Errors** (F12 → Console tab)
2. **Server Console Output** (Terminal where server is running)
3. **Network Tab** (F12 → Network tab, show failed requests)
4. **Current URL** (What URL shows in browser)
5. **User Data** (From localStorage)

---

## Expected Behavior:

### After Admin Login:
- URL: `http://localhost:3000/admin-dashboard`
- See: Stats cards, Quick actions, Recent subjects table
- Navbar shows: Dashboard, Regulations, Logout

### After Staff Login:
- URL: `http://localhost:3000/staff-dashboard`
- See: Quick actions, Enroll form (optional), My subjects
- Navbar shows: Dashboard, Logout

---

**If none of this works, share:**
1. Screenshot of blank page
2. Browser console errors
3. Server terminal output
4. What you see in Network tab


---

## Issue: Login Fails with "Invalid Credentials" (Plain Text Password Issue)

### Problem:
If you have existing users in MongoDB with plain text passwords (not hashed), login will fail even with correct credentials.

### Symptoms:
- Login shows "Invalid credentials" even with correct email/password
- Server console shows no errors
- User exists in database but can't login

### Solution Option 1: Hash Existing Passwords (Recommended)

Run the password hashing script to convert all plain text passwords to secure hashed passwords:

```bash
cd server
node scripts/hashPlainTextPasswords.js
```

This script will:
- Find all users with plain text passwords
- Hash them using bcrypt
- Update the database
- Show you which passwords were updated

### Solution Option 2: Temporary Workaround (Already Implemented)

The login system now supports BOTH hashed and plain text passwords for backward compatibility:
1. First tries bcrypt comparison (for hashed passwords)
2. If that fails, tries direct comparison (for plain text passwords)
3. Logs a warning if plain text password is used

However, for security, you should hash all passwords using Option 1.

### How to Check Password Type:

In MongoDB shell:
```javascript
use curriculum_mapping
db.teachers.find({}, { email: 1, password: 1 })
```

- **Hashed password**: Starts with `$2a$`, `$2b$`, or `$2y$` (e.g., `$2a$10$abc123...`)
- **Plain text password**: Regular text (e.g., `admin123`, `staff123`)

### After Hashing:
1. All passwords will be securely hashed
2. Login will work normally
3. No more security warnings in console
4. Users can still use their same passwords (they're just stored securely now)

---

## Issue: bcrypt.compare() Error

### Error Message:
```
Error: data and hash arguments required
```

### Cause:
- Password field is empty or undefined in database
- Trying to compare with null/undefined value

### Solution:
1. Check if user has a password in database:
```javascript
db.teachers.find({ password: { $exists: false } })
db.teachers.find({ password: null })
db.teachers.find({ password: "" })
```

2. Add passwords to users without them:
```javascript
db.teachers.updateOne(
  { email: "user@ssn.edu.in" },
  { $set: { password: "temporaryPassword123" } }
)
```

3. Then run the hashing script to secure them:
```bash
node scripts/hashPlainTextPasswords.js
```

---
