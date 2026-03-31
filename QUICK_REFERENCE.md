# 📋 Quick Reference Card

## 🚀 **Start the System**

```bash
# Terminal 1 - Backend
cd server && npm start

# Terminal 2 - Frontend
cd client && npm start
```

**Access**: http://localhost:3000

---

## 🔑 **Login Credentials**

| Role | Email | Password |
|------|-------|----------|
| Admin | hod.cse@ssn.edu.in | admin123 |
| Staff | emp001@ssn.edu.in | staff123 |

---

## 📊 **Database Collections (14)**

1. teachers
2. students
3. subjects
4. regulations
5. enrollments
6. assessments
7. internal_absentees
8. sat_marks
9. co_mappings
10. assignment_results
11. assignment_uploads
12. endsem_results
13. endsem_co_mappings
14. endsem_uploads

---

## 🔌 **API Endpoints (29+)**

### Auth
- POST /api/register
- POST /api/login

### Regulations
- GET /api/regulations
- GET /api/regulations/active
- POST /api/regulations
- PUT /api/regulations/:id

### Subjects
- POST /api/create-subject
- POST /api/get-subject
- GET /api/subjects
- GET /api/my-subjects
- GET /api/admin-subjects
- PATCH /api/subjects/:id/threshold

### Students
- POST /api/upload-students/:subjectId
- GET /api/subjects/:subjectId/students

### Assessments
- POST /api/upload-cat/:subjectId
- GET /api/assessments/:subjectId
- GET /api/internal-absentees/:subjectId

### SAT
- POST /api/sat-co-mapping/:subjectId
- GET /api/sat-co-mapping/:subjectId
- POST /api/upload-sat/:subjectId
- GET /api/sat-marks/:subjectId

### Assignments
- POST /api/upload-assignment/:subjectId
- GET /api/assignment-marks/:subjectId
- GET /api/assignment-uploads/:subjectId

### End Semester
- POST /api/endsem-co-mapping/:subjectId
- GET /api/endsem-co-mapping/:subjectId
- POST /api/upload-endsem/:subjectId
- GET /api/endsem-marks/:subjectId

---

## 📝 **Excel Formats**

### Students
```
Register Number | Student Name | Department | Regulation | Year Level
```

### CAT Marks
```
Register Number | Marks | Attendance
```
- Attendance: 1 = present, 0 = absent

### SAT Marks
```
Reg_No | Student_Name | Q1 | Q2 | Q3 | Q4 | Q5 | Total
```
- R2017, R2021: 5 questions
- R2023, R2024: 6 questions

### Assignment
```
Register Number | Student Name | Marks
```
- Marks: 0-100

### End Semester
```
Register No | Name | Q1 | Q2 | ... | Q20 | Total
```
- Part A: Q1-Q5 (2 marks)
- Part B: Q6-Q10 (6 marks)
- Part C: Q11-Q20 (12 marks)

---

## 🎯 **Key Validations**

### SAT
- ✅ CO mapping must exist
- ✅ Student must be absent in CAT
- ❌ Rejects if attended both CATs

### Assignment
- ✅ Marks: 0-100
- ✅ Student must be enrolled

### End Semester
- ✅ CO mapping must exist
- ✅ All 20 questions mapped
- ✅ Absent: all -1, Total = -30

---

## 🔒 **Security**

- JWT: 24-hour expiry
- Email: @ssn.edu.in only
- Password: bcrypt hashed
- Roles: Admin/Staff
- Protected routes

---

## 📁 **Project Structure**

```
smart_curriculum_mapping/
├── server/          # Backend
│   ├── models/      # 14 collections
│   ├── routes/      # 7 route files
│   └── middleware/  # Auth
├── client/          # Frontend
│   ├── pages/       # 15+ pages
│   └── styles/      # CSS files
└── Documentation/   # 8 guides
```

---

## 🎓 **Workflows**

### Admin
1. Login
2. Create Regulation
3. Create Subject + Threshold
4. View Reports

### Staff
1. Login
2. Enroll Subject
3. Upload Students
4. Upload CAT1 & CAT2
5. Create SAT CO Map
6. Upload SAT Marks
7. Upload Assignments
8. Create EndSem CO Map
9. Upload EndSem Marks
10. View & Export Marks

---

## 🐛 **Common Issues**

| Issue | Solution |
|-------|----------|
| MongoDB Error | Check MONGO_URI in .env |
| Port in Use | Change PORT in .env |
| Token Error | Clear localStorage, login again |
| Excel Fails | Check column names |
| SAT Rejected | Student must be absent in CAT |

---

## 📚 **Documentation**

1. **DEVELOPER_QUICK_START.md** - Setup
2. **COMPLETE_SYSTEM_GUIDE.md** - Full guide
3. **API_ENDPOINTS_GUIDE.md** - API docs
4. **TESTING_CHECKLIST.md** - Testing
5. **FINAL_DEPLOYMENT_GUIDE.md** - Deploy

---

## ✅ **Status**

**Backend**: ✅ 100% Complete  
**Frontend**: ✅ 100% Complete  
**Database**: ✅ 100% Complete  
**Docs**: ✅ 100% Complete  

---

## 🚀 **Deploy**

### Heroku (Backend)
```bash
heroku create app-name
heroku config:set MONGO_URI=...
git push heroku main
```

### Vercel (Frontend)
```bash
cd client
vercel
```

### MongoDB Atlas
1. Create cluster
2. Get connection string
3. Update MONGO_URI

---

**Version**: 2.0.0  
**Status**: Production Ready ✅  
**Date**: March 2026  

---

**🎉 READY TO USE! 🚀**
