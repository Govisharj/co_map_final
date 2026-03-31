# 🔐 Password Fix Guide

## Problem Fixed
Your login was failing because the database had plain text passwords but the code was trying to use bcrypt hashing.

## What Was Changed

### 1. Updated Login Logic (server/server.js)
The login now handles BOTH types of passwords:
- **Hashed passwords** (secure, starts with `$2a$`, `$2b$`, or `$2y$`)
- **Plain text passwords** (insecure, for backward compatibility)

```javascript
// Try bcrypt comparison first (for hashed passwords)
let isMatch = false;
try {
  isMatch = await bcrypt.compare(password, user.password);
} catch (err) {
  // If bcrypt fails, it might be a plain text password
  isMatch = false;
}

// If bcrypt didn't match, try plain text comparison
if (!isMatch && user.password === password) {
  isMatch = true;
  console.log("⚠️  Warning: User logged in with plain text password.");
}
```

## How to Test

### Test 1: Login with Existing Plain Text Passwords
```bash
# Start the server
cd server
npm start

# In another terminal, start the client
cd client
npm start
```

Try logging in with your existing credentials:
- Email: `admin@gmail.com` → Change to `admin@ssn.edu.in` (SSN email required)
- Password: `123456`

### Test 2: Check What's in Your Database
```bash
mongosh
use curriculum_mapping
db.teachers.find({}, { email: 1, password: 1 })
```

You'll see something like:
```javascript
// Plain text (insecure):
{ email: "admin@gmail.com", password: "123456" }

// Hashed (secure):
{ email: "hod.cse@ssn.edu.in", password: "$2a$10$abc123..." }
```

## Secure Your Passwords (Recommended)

### Step 1: Run the Hashing Script
```bash
cd server
node scripts/hashPlainTextPasswords.js
```

This will:
- Find all users with plain text passwords
- Convert them to secure hashed passwords
- Show you what was updated

### Step 2: Verify Passwords Are Hashed
```bash
mongosh
use curriculum_mapping
db.teachers.find({}, { email: 1, password: 1 })
```

All passwords should now start with `$2a$`, `$2b$`, or `$2y$`.

### Step 3: Test Login Again
Your users can still use the SAME passwords, they're just stored securely now!

## Important Notes

### ⚠️ SSN Email Requirement
The system ONLY accepts `@ssn.edu.in` emails. You need to update your existing users:

```javascript
// In mongosh:
use curriculum_mapping

// Update admin email
db.teachers.updateOne(
  { email: "admin@gmail.com" },
  { $set: { email: "admin@ssn.edu.in" } }
)

// Or create new admin with SSN email
db.teachers.insertOne({
  name: "Admin",
  email: "admin@ssn.edu.in",
  password: "123456",  // Will be hashed by script
  role: "admin",
  department: "CSE",
  isActive: true
})
```

### 🔒 Security Best Practices
1. **Always hash passwords** - Run the hashing script after adding users
2. **Use strong passwords** - Minimum 8 characters
3. **Never commit passwords** - Keep them in .env or secure storage
4. **Regular updates** - Change passwords periodically

## Default Credentials (After Setup)

### Admin (HOD):
- CSE: `hod.cse@ssn.edu.in` / `admin123`
- ECE: `hod.ece@ssn.edu.in` / `admin123`
- EEE: `hod.eee@ssn.edu.in` / `admin123`

### Staff:
- `emp001@ssn.edu.in` / `staff123`
- `emp002@ssn.edu.in` / `staff123`

## Troubleshooting

### Issue: Still getting "Invalid credentials"
1. Check email ends with `@ssn.edu.in`
2. Verify user exists in database
3. Check server console for errors
4. Try clearing browser localStorage

### Issue: Script fails to hash passwords
1. Make sure MongoDB is running
2. Check MONGO_URI in .env file
3. Verify bcryptjs is installed: `npm install bcryptjs`

### Issue: Need to add new users
Use the register API or add directly to MongoDB, then run the hashing script:
```bash
node scripts/hashPlainTextPasswords.js
```

## Summary

✅ Login now works with both plain text and hashed passwords
✅ Script available to hash all existing passwords
✅ SSN email validation enforced
✅ Backward compatible with existing data
✅ Security warnings logged for plain text passwords

**Next Step**: Run `node scripts/hashPlainTextPasswords.js` to secure all passwords!
