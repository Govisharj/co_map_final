# 🚀 Developer Quick Start Guide

## Get Up and Running in 5 Minutes!

---

## 📋 Prerequisites

Make sure you have these installed:
- ✅ Node.js (v14 or higher)
- ✅ MongoDB (running locally or MongoDB Atlas)
- ✅ npm or yarn
- ✅ Git (optional)

---

## ⚡ Quick Setup

### Step 1: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 2: Configure Environment

The `.env` file is already configured:
```
MONGO_URI=mongodb://127.0.0.1:27017/curriculum_mapping
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
```

**Important**: Change `JWT_SECRET` in production!

### Step 3: Start MongoDB

**Windows**:
```bash
net start MongoDB
```

**macOS/Linux**:
```bash
sudo systemctl start mongod
```

**Or use MongoDB Atlas** (cloud):
- Update `MONGO_URI` in `.env` with your Atlas connection string

### Step 4: Seed Database (Optional)

```bash
npm run seed
```

This creates:
- Admin: hod.cse@ssn.edu.in / admin123
- Staff: emp001@ssn.edu.in / staff123
- Sample regulations

### Step 5: Start Backend Server

```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

Server runs on: `http://localhost:5000`

### Step 6: Install Frontend Dependencies

```bash
cd ../client
npm install
```

### Step 7: Start Frontend

```bash
npm start
```

Frontend runs on: `http://localhost:3000`

---

## 🧪 Test the System

### Option 1: Use the Frontend

1. Open `http://localhost:3000`
2. Click "Admin/HOD Login"
3. Login with: hod.cse@ssn.edu.in / admin123
4. Create a regulation
5. Create a subject with threshold

### Option 2: Use Postman/Thunder Client

**Test Login**:
```
POST http://localhost:5000/api/login
Content-Type: application/json

{
  "email": "hod.cse@ssn.edu.in",
  "password": "admin123"
}
```

**Copy the token from response**

**Test Create Regulation**:
```
POST http://localhost:5000/api/regulations
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "code": "R2024",
  "name": "Regulation 2024",
  "startYear": 2024,
  "endYear": 2028,
  "department": "CSE",
  "description": "New regulation"
}
```

---

## 📁 Project Structure

```
smart_curriculum_mapping/
├── server/                    # Backend
│   ├── middleware/           # Auth middleware
│   ├── models/              # Mongoose models (14 collections)
│   ├── routes/              # API routes (7 route files)
│   ├── scripts/             # Database seeding
│   ├── server.js            # Main server file
│   ├── .env                 # Environment variables
│   └── package.json
│
├── client/                   # Frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   └── styles/          # CSS files
│   └── package.json
│
└── Documentation/           # All guides
    ├── COMPLETE_SYSTEM_GUIDE.md
    ├── API_ENDPOINTS_GUIDE.md
    ├── IMPLEMENTATION_SUMMARY.md
    └── DEVELOPER_QUICK_START.md (this file)
```

---

## 🔑 Default Credentials

### Admin (HOD)
- **Email**: hod.cse@ssn.edu.in
- **Password**: admin123
- **Role**: admin
- **Department**: CSE

### Staff (Faculty)
- **Email**: emp001@ssn.edu.in
- **Password**: staff123
- **Role**: staff
- **Department**: CSE

---

## 🎯 Key Features to Test

### 1. Admin Workflow
1. Login as admin
2. Create regulation (R2024)
3. Create subject with threshold
4. View all subjects

### 2. Staff Workflow
1. Login as staff
2. Enroll subject (auto-fill from admin subject)
3. Upload student list (Excel)
4. Upload CAT1 marks with attendance
5. Create SAT CO mapping
6. Upload SAT marks (only for absentees)
7. Upload Assignment marks
8. Create End Semester CO mapping
9. Upload End Semester marks
10. View all marks

---

## 📊 Sample Excel Files

### Student List (students.xlsx)
```
Register Number | Student Name | Department | Regulation | Year Level
22CS001         | Rahul Kumar  | CSE        | R2021      | 3
22CS002         | Sneha Patel  | CSE        | R2021      | 3
22CS003         | Amit Shah    | CSE        | R2021      | 3
```

### CAT Marks (cat1.xlsx)
```
Register Number | Marks | Attendance
22CS001         | 85    | 1
22CS002         | -1    | 0
22CS003         | 78    | 1
```

### SAT Marks (sat.xlsx) - 5 questions for R2021
```
Reg_No  | Student_Name | Q1 | Q2 | Q3 | Q4 | Q5 | Total
22CS002 | Sneha Patel  | 4  | 5  | 3  | 2  | 4  | 18
```

### Assignment Marks (assignment1.xlsx)
```
Register Number | Student Name | Marks
22CS001         | Rahul Kumar  | 85
22CS002         | Sneha Patel  | 92
22CS003         | Amit Shah    | 78
```

### End Semester Marks (endsem.xlsx)
```
Register No | Name        | Q1 | Q2 | ... | Q20 | Total
22CS001     | Rahul Kumar | 2  | 2  | ... | 10  | 85
22CS002     | Sneha Patel | -1 | -1 | ... | -1  | -30
```

---

## 🔧 Common Issues & Solutions

### Issue 1: MongoDB Connection Error
**Error**: `MongoNetworkError: connect ECONNREFUSED`

**Solution**:
- Make sure MongoDB is running
- Check `MONGO_URI` in `.env`
- Try: `mongodb://localhost:27017/curriculum_mapping` or `mongodb://127.0.0.1:27017/curriculum_mapping`

### Issue 2: Port Already in Use
**Error**: `EADDRINUSE: address already in use :::5000`

**Solution**:
- Change `PORT` in `.env` to 5001 or another port
- Or kill the process using port 5000

### Issue 3: JWT Token Errors
**Error**: `Invalid token` or `Access denied`

**Solution**:
- Clear localStorage in browser
- Login again to get a new token
- Check if token is expired (24 hours)

### Issue 4: Excel Upload Fails
**Error**: `Missing registration number in row`

**Solution**:
- Check column names in Excel file
- Supported names: "Register Number", "regNo", "RegNo", "Reg No"
- First row must be headers

### Issue 5: SAT Upload Rejected
**Error**: `Student attended both CAT exams but SAT marks entered`

**Solution**:
- SAT is only for students absent in CAT1 or CAT2
- Check internal_absentees collection
- Mark student as absent in CAT upload first

---

## 📚 Documentation Files

1. **COMPLETE_SYSTEM_GUIDE.md** - Full system documentation
2. **API_ENDPOINTS_GUIDE.md** - All API endpoints with examples
3. **IMPLEMENTATION_SUMMARY.md** - What's been built
4. **DEVELOPER_QUICK_START.md** - This file

---

## 🧪 Testing Checklist

### Backend Testing
- [ ] Server starts without errors
- [ ] MongoDB connection successful
- [ ] Login endpoint works
- [ ] Token generation works
- [ ] Protected routes require token
- [ ] Admin-only routes check role
- [ ] Excel file upload works
- [ ] Data is stored in MongoDB

### Frontend Testing
- [ ] Landing page loads
- [ ] Login redirects to dashboard
- [ ] Admin can create regulations
- [ ] Admin can create subjects
- [ ] Staff can enroll subjects
- [ ] Staff can upload students
- [ ] Staff can upload marks
- [ ] Marks are displayed correctly

---

## 🎓 Learning Resources

### MongoDB
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Guide](https://mongoosejs.com/docs/guide.html)

### Express.js
- [Express Documentation](https://expressjs.com/)
- [Express Routing](https://expressjs.com/en/guide/routing.html)

### React
- [React Documentation](https://react.dev/)
- [React Router](https://reactrouter.com/)

### JWT
- [JWT Introduction](https://jwt.io/introduction)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

---

## 🚀 Deployment

### Backend Deployment (Heroku)
```bash
# Install Heroku CLI
# Login to Heroku
heroku login

# Create app
heroku create your-app-name

# Set environment variables
heroku config:set MONGO_URI=your_mongodb_atlas_uri
heroku config:set JWT_SECRET=your_secret_key

# Deploy
git push heroku main
```

### Frontend Deployment (Vercel)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd client
vercel
```

### Database (MongoDB Atlas)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create cluster
3. Get connection string
4. Update `MONGO_URI` in `.env`

---

## 💡 Pro Tips

1. **Use nodemon for development**:
   ```bash
   npm install -g nodemon
   nodemon server.js
   ```

2. **Use MongoDB Compass** to view database:
   - Download from [MongoDB Compass](https://www.mongodb.com/products/compass)
   - Connect to `mongodb://localhost:27017`

3. **Use Postman Collections**:
   - Save all API requests in a collection
   - Share with team members

4. **Enable CORS for different ports**:
   - Already configured in `server.js`
   - Allows frontend (3000) to call backend (5000)

5. **Check logs for debugging**:
   - Backend: Console output
   - Frontend: Browser console (F12)

---

## 🎯 Next Steps

1. **Explore the Code**:
   - Read through models in `server/models/`
   - Check routes in `server/routes/`
   - Understand authentication in `server/middleware/auth.js`

2. **Test All Features**:
   - Follow the complete workflow in COMPLETE_SYSTEM_GUIDE.md
   - Test each API endpoint in API_ENDPOINTS_GUIDE.md

3. **Customize**:
   - Add your college name
   - Add more departments
   - Customize email domain
   - Add more regulations

4. **Extend**:
   - Add CO attainment calculation
   - Add reports and analytics
   - Add email notifications
   - Add student portal

---

## 🆘 Need Help?

1. **Check Documentation**:
   - COMPLETE_SYSTEM_GUIDE.md
   - API_ENDPOINTS_GUIDE.md

2. **Check Logs**:
   - Backend console
   - Browser console

3. **Common Issues**:
   - See "Common Issues & Solutions" above

4. **Debug Mode**:
   - Add `console.log()` statements
   - Use `debugger` in code
   - Check MongoDB data with Compass

---

## ✅ You're All Set!

Your Smart Curriculum Mapping and CO Attainment System is ready to use!

**Happy Coding! 🎉**

---

**Version**: 2.0.0  
**Last Updated**: March 2026  
**Status**: Production Ready ✅
