# 🔑 Default Login Credentials

## Admin Accounts (HOD - Head of Department)

### Computer Science and Engineering (CSE)
- **Email**: `hod.cse@ssn.edu.in`
- **Password**: `admin123`
- **Role**: Admin
- **Department**: CSE

### Electronics and Communication Engineering (ECE)
- **Email**: `hod.ece@ssn.edu.in`
- **Password**: `admin123`
- **Role**: Admin
- **Department**: ECE

### Electrical and Electronics Engineering (EEE)
- **Email**: `hod.eee@ssn.edu.in`
- **Password**: `admin123`
- **Role**: Admin
- **Department**: EEE

### Information Technology (IT)
- **Email**: `hod.it@ssn.edu.in`
- **Password**: `admin123`
- **Role**: Admin
- **Department**: IT

### Mechanical Engineering (MECH)
- **Email**: `hod.mech@ssn.edu.in`
- **Password**: `admin123`
- **Role**: Admin
- **Department**: MECH

### Civil Engineering (CIVIL)
- **Email**: `hod.civil@ssn.edu.in`
- **Password**: `admin123`
- **Role**: Admin
- **Department**: CIVIL

---

## Staff Accounts (Faculty)

### Staff Member 1
- **Email**: `emp001@ssn.edu.in`
- **Password**: `staff123`
- **Role**: Staff
- **Department**: CSE
- **Employee ID**: EMP001

### Staff Member 2
- **Email**: `emp002@ssn.edu.in`
- **Password**: `staff123`
- **Role**: Staff
- **Department**: ECE
- **Employee ID**: EMP002

### Staff Member 3
- **Email**: `emp003@ssn.edu.in`
- **Password**: `staff123`
- **Role**: Staff
- **Department**: EEE
- **Employee ID**: EMP003

### Staff Member 4
- **Email**: `emp004@ssn.edu.in`
- **Password**: `staff123`
- **Role**: Staff
- **Department**: IT
- **Employee ID**: EMP004

### Staff Member 5
- **Email**: `emp005@ssn.edu.in`
- **Password**: `staff123`
- **Role**: Staff
- **Department**: MECH
- **Employee ID**: EMP005

---

## How to Use

### For Admin Login:
1. Go to `http://localhost:3000`
2. Click on **"Admin / HOD"** card
3. Enter admin email and password
4. You'll be redirected to Admin Dashboard

**Admin Capabilities:**
- View all subjects in department
- Manage regulations
- Set threshold values for subjects
- View department statistics
- Cannot upload students (that's staff responsibility)

### For Staff Login:
1. Go to `http://localhost:3000`
2. Click on **"Staff / Faculty"** card
3. Enter staff email and password
4. You'll be redirected to Staff Dashboard

**Staff Capabilities:**
- Enroll subjects for classes
- Upload student lists (CSV/Excel)
- Upload assessment marks (CAT1, CAT2, SAT, Attendance, etc.)
- View marks for their subjects
- Export marks to Excel

---

## Creating These Accounts in Database

### Option 1: Use the Seed Script
```bash
cd server
node scripts/seedDatabase.js
```

This will create all default admin and staff accounts automatically.

### Option 2: Manual Creation via MongoDB

```javascript
// Connect to MongoDB
mongosh
use curriculum_mapping

// Create Admin Accounts
db.teachers.insertMany([
  {
    name: "HOD CSE",
    email: "hod.cse@ssn.edu.in",
    password: "admin123",
    role: "admin",
    department: "CSE",
    isActive: true
  },
  {
    name: "HOD ECE",
    email: "hod.ece@ssn.edu.in",
    password: "admin123",
    role: "admin",
    department: "ECE",
    isActive: true
  },
  {
    name: "HOD EEE",
    email: "hod.eee@ssn.edu.in",
    password: "admin123",
    role: "admin",
    department: "EEE",
    isActive: true
  },
  {
    name: "HOD IT",
    email: "hod.it@ssn.edu.in",
    password: "admin123",
    role: "admin",
    department: "IT",
    isActive: true
  },
  {
    name: "HOD MECH",
    email: "hod.mech@ssn.edu.in",
    password: "admin123",
    role: "admin",
    department: "MECH",
    isActive: true
  },
  {
    name: "HOD CIVIL",
    email: "hod.civil@ssn.edu.in",
    password: "admin123",
    role: "admin",
    department: "CIVIL",
    isActive: true
  }
])

// Create Staff Accounts
db.teachers.insertMany([
  {
    name: "Staff Member 1",
    email: "emp001@ssn.edu.in",
    password: "staff123",
    role: "staff",
    department: "CSE",
    employeeId: "EMP001",
    isActive: true
  },
  {
    name: "Staff Member 2",
    email: "emp002@ssn.edu.in",
    password: "staff123",
    role: "staff",
    department: "ECE",
    employeeId: "EMP002",
    isActive: true
  },
  {
    name: "Staff Member 3",
    email: "emp003@ssn.edu.in",
    password: "staff123",
    role: "staff",
    department: "EEE",
    employeeId: "EMP003",
    isActive: true
  },
  {
    name: "Staff Member 4",
    email: "emp004@ssn.edu.in",
    password: "staff123",
    role: "staff",
    department: "IT",
    employeeId: "EMP004",
    isActive: true
  },
  {
    name: "Staff Member 5",
    email: "emp005@ssn.edu.in",
    password: "staff123",
    role: "staff",
    department: "MECH",
    employeeId: "EMP005",
    isActive: true
  }
])
```

### Option 3: Use Register API
```bash
# Create Admin
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "HOD CSE",
    "email": "hod.cse@ssn.edu.in",
    "password": "admin123",
    "role": "admin",
    "department": "CSE"
  }'

# Create Staff
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Staff Member 1",
    "email": "emp001@ssn.edu.in",
    "password": "staff123",
    "role": "staff",
    "department": "CSE",
    "employeeId": "EMP001"
  }'
```

---

## After Creating Accounts

### Secure the Passwords (Important!)
After creating accounts with plain text passwords, run the hashing script:

```bash
cd server
node scripts/hashPlainTextPasswords.js
```

This will convert all plain text passwords to secure bcrypt hashes.

---

## Security Notes

⚠️ **IMPORTANT**: These are DEFAULT credentials for initial setup only!

### For Production:
1. Change all default passwords immediately
2. Use strong passwords (minimum 8 characters, mix of letters, numbers, symbols)
3. Never commit passwords to version control
4. Store credentials securely
5. Implement password reset functionality
6. Enable two-factor authentication (future enhancement)

### Password Requirements:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (recommended)

---

## Troubleshooting

### Can't Login?
1. Verify email ends with `@ssn.edu.in`
2. Check if user exists: `db.teachers.find({ email: "your@ssn.edu.in" })`
3. Verify password is correct
4. Check server console for errors
5. Clear browser localStorage and try again

### Need to Reset Password?
```javascript
// In mongosh:
use curriculum_mapping
db.teachers.updateOne(
  { email: "user@ssn.edu.in" },
  { $set: { password: "newPassword123" } }
)

// Then hash it:
// Exit mongosh and run:
node scripts/hashPlainTextPasswords.js
```

### Need to Add More Users?
Use the register API or add directly to MongoDB, then run the password hashing script.

---

## Quick Reference

| Role | Email Pattern | Default Password | Capabilities |
|------|--------------|------------------|--------------|
| Admin | `hod.[dept]@ssn.edu.in` | `admin123` | Manage regulations, set thresholds, view stats |
| Staff | `emp[number]@ssn.edu.in` | `staff123` | Enroll subjects, upload students, upload marks |

**Remember**: All emails MUST end with `@ssn.edu.in`!
