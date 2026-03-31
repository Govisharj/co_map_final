# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Step 2: Start MongoDB

Make sure MongoDB is running on your system:

```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Step 3: Seed the Database

```bash
cd server
npm run seed
```

This creates:
- ✅ Admin user: `admin@college.edu` / `admin123`
- ✅ Teacher user: `teacher@college.edu` / `teacher123`
- ✅ Sample regulations

### Step 4: Start the Backend

```bash
cd server
npm start
```

Server runs on: http://localhost:5000

### Step 5: Start the Frontend

Open a new terminal:

```bash
cd client
npm start
```

Client runs on: http://localhost:3000

### Step 6: Login

1. Open http://localhost:3000
2. Login with:
   - **Admin:** admin@college.edu / admin123
   - **Teacher:** teacher@college.edu / teacher123

## 🎯 First Tasks

### As Admin:

1. **Create a Regulation**
   - Click "Regulations" in navbar
   - Click "+ Add New Regulation"
   - Fill in details (e.g., R2024, Computer Science)
   - Submit

2. **Create a Subject with Threshold**
   - Go to Dashboard
   - Fill in subject form
   - Set threshold (e.g., 50%)
   - Click "Save Subject & Upload Students"

3. **Upload Students**
   - Prepare Excel file with columns: regNo, name
   - Upload the file
   - View success message

### As Teacher:

1. **Create a Subject**
   - Go to Dashboard
   - Fill in subject form
   - Threshold is read-only (set by admin)
   - Click "Save Subject & Upload Students"

2. **Upload Students**
   - Same as admin process

## 📊 Sample Excel File

Create `students.xlsx` with:

| regNo | name | department | regulation | yearLevel |
|-------|------|------------|------------|-----------|
| 2024001 | John Doe | Computer Science | R2024 | 1 |
| 2024002 | Jane Smith | Computer Science | R2024 | 1 |
| 2024003 | Bob Johnson | Computer Science | R2024 | 1 |

## 🔧 Troubleshooting

### MongoDB not connecting?
```bash
# Check if MongoDB is running
# Windows
sc query MongoDB

# macOS/Linux
sudo systemctl status mongod
```

### Port 3000 or 5000 already in use?
```bash
# Kill the process
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

### Can't login?
- Clear browser localStorage
- Run `npm run seed` again
- Check server console for errors

## 📝 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | admin123 |
| Teacher | teacher@college.edu | teacher123 |

## 🎨 Features to Try

1. ✅ Create multiple regulations
2. ✅ Create subjects across different semesters
3. ✅ Upload student lists
4. ✅ Auto-fill subject details (enter subject code + regulation)
5. ✅ Set thresholds as admin
6. ✅ View all regulations

## 📚 Next Steps

- Read the full [README.md](README.md)
- Check [SAMPLE_STUDENT_TEMPLATE.md](SAMPLE_STUDENT_TEMPLATE.md) for Excel format
- Explore the API endpoints
- Customize the UI colors and branding

## 🆘 Need Help?

- Check server console for backend errors
- Check browser console for frontend errors
- Verify MongoDB is running
- Ensure all dependencies are installed
- Check that ports 3000 and 5000 are available

## 🎉 You're Ready!

Your Smart Curriculum Mapping System is now running. Start creating regulations, subjects, and uploading students!
