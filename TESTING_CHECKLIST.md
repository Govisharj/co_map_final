# ✅ Testing Checklist - Smart Curriculum Mapping System

## 🧪 Complete Testing Guide

Use this checklist to ensure all features are working correctly.

---

## 🔐 Authentication Testing

### Registration
- [ ] Admin can register new staff members
- [ ] Email validation works (@ssn.edu.in only)
- [ ] Password is hashed in database
- [ ] Invalid email is rejected
- [ ] Duplicate email is rejected
- [ ] All required fields are validated

### Login
- [ ] Admin can login with correct credentials
- [ ] Staff can login with correct credentials
- [ ] Invalid credentials are rejected
- [ ] Inactive account is rejected
- [ ] JWT token is generated (24-hour expiry)
- [ ] Token is stored in localStorage
- [ ] User is redirected to correct dashboard

### Token Management
- [ ] Token is sent in Authorization header
- [ ] Protected routes require valid token
- [ ] Expired token is rejected
- [ ] Invalid token is rejected
- [ ] Token refresh works (if implemented)

---

## 📋 Regulation Testing (Admin Only)

### Create Regulation
- [ ] Admin can create new regulation
- [ ] All fields are saved correctly
- [ ] Duplicate regulation code is rejected
- [ ] Regulation appears in active list
- [ ] Staff cannot create regulations

### View Regulations
- [ ] All regulations are displayed
- [ ] Active regulations are filtered correctly
- [ ] Regulation details are accurate
- [ ] Status badges show correctly (Active/Inactive)

### Update Regulation
- [ ] Admin can update regulation
- [ ] Changes are saved correctly
- [ ] Can toggle active/inactive status
- [ ] Staff cannot update regulations

---

## 📚 Subject Testing

### Admin Subject Creation
- [ ] Admin can create base subject
- [ ] Threshold is set by admin
- [ ] Subject appears in admin subjects list
- [ ] Subject is available for staff enrollment
- [ ] Duplicate subject is handled correctly

### Staff Subject Enrollment
- [ ] Staff can enroll subject
- [ ] Auto-fill works for existing subjects
- [ ] Threshold is read-only for staff
- [ ] Subject code + regulation + year triggers auto-fill
- [ ] Class name and section are saved
- [ ] Teacher name is saved
- [ ] Redirects to student upload page

### Subject Retrieval
- [ ] Get all subjects works
- [ ] Filter by regulation works
- [ ] Filter by department works
- [ ] Filter by academic year works
- [ ] My subjects shows only staff's subjects
- [ ] Admin subjects shows only admin-created subjects

### Threshold Update
- [ ] Admin can update threshold
- [ ] Staff cannot update threshold
- [ ] Changes are reflected immediately
- [ ] Enrolled subjects inherit admin threshold

---

## 👥 Student Testing

### Student Upload
- [ ] Excel file is accepted (CSV, XLS, XLSX)
- [ ] Required columns are validated (regNo, name)
- [ ] Optional columns are processed
- [ ] New students are created
- [ ] Existing students are reused
- [ ] Enrollments are created
- [ ] Duplicate enrollments are prevented
- [ ] Statistics are accurate (enrolled, skipped, total)
- [ ] Error details are provided

### Column Name Variations
- [ ] "Register Number" works
- [ ] "regNo" works
- [ ] "RegNo" works
- [ ] "Reg No" works
- [ ] "Student ID" works
- [ ] "Roll No" works
- [ ] "name" works
- [ ] "Name" works
- [ ] "Student Name" works

### Student Retrieval
- [ ] Get enrolled students works
- [ ] Students are sorted by regNo
- [ ] Student details are populated
- [ ] Enrollment status is shown

---

## 📝 CAT Assessment Testing

### CAT1 Upload
- [ ] Excel file is accepted
- [ ] Marks are stored correctly
- [ ] Attendance is tracked (1 = present, 0 = absent)
- [ ] Absent students (marks = -1) are identified
- [ ] Internal absentees collection is updated
- [ ] Statistics are accurate (uploaded, absent, skipped)
- [ ] Error details are provided

### CAT2 Upload
- [ ] Same as CAT1
- [ ] Separate absentee tracking
- [ ] Can mark different students as absent

### Internal Absentees
- [ ] Absentees are tracked per exam (CAT1, CAT2)
- [ ] Get absentees by exam type works
- [ ] Get all absentees works
- [ ] Absentee list is accurate

---

## 🎯 SAT Testing

### SAT CO Mapping
- [ ] Question count is determined by regulation
  - [ ] R2017, R2021: 5 questions
  - [ ] R2023, R2024: 6 questions
- [ ] All questions must be mapped
- [ ] CO count is validated (1-6)
- [ ] Mapping is saved correctly
- [ ] Duplicate mapping is prevented
- [ ] Can update existing mapping

### SAT Marks Upload
- [ ] CO mapping must exist first
- [ ] Excel file is accepted
- [ ] Question marks are stored correctly
- [ ] Total is calculated
- [ ] Absent students (all -1, Total = -1) are identified
- [ ] Eligibility validation works:
  - [ ] Student absent in CAT1 → allowed
  - [ ] Student absent in CAT2 → allowed
  - [ ] Student attended both CATs → rejected
- [ ] Error message for ineligible students
- [ ] Statistics are accurate

### SAT Retrieval
- [ ] Get SAT marks works
- [ ] Marks are sorted by regNo
- [ ] Question-wise marks are displayed
- [ ] Total is accurate
- [ ] Attendance status is shown

---

## 📄 Assignment Testing

### Assignment 1 Upload
- [ ] Excel file is accepted
- [ ] Marks are validated (0-100 range)
- [ ] Marks outside range are rejected
- [ ] Student enrollment is validated
- [ ] Marks are stored correctly
- [ ] Upload history is created
- [ ] Statistics are accurate

### Assignment 2 Upload
- [ ] Same as Assignment 1
- [ ] Separate from Assignment 1
- [ ] Can have different marks

### Assignment Retrieval
- [ ] Get marks by assignment number works
- [ ] Get all assignment marks works
- [ ] Marks are sorted by regNo
- [ ] Upload history is accurate

---

## 🎓 End Semester Testing

### End Semester CO Mapping
- [ ] CO count selection works (1-6)
- [ ] All 20 questions must be mapped
- [ ] Part A: Q1-Q5 mapping works
- [ ] Part B: Q6-Q10 mapping works
- [ ] Part C: Q11-Q20 mapping works
- [ ] Mapping is saved correctly
- [ ] Duplicate mapping is prevented
- [ ] Can update existing mapping

### End Semester Marks Upload
- [ ] CO mapping must exist first
- [ ] Excel file is accepted
- [ ] All 20 question marks are stored
- [ ] Part A marks are stored (Q1-Q5)
- [ ] Part B marks are stored (Q6-Q10)
- [ ] Part C marks are stored (Q11-Q20)
- [ ] Total is calculated
- [ ] Absent detection works (all -1, Total = -30)
- [ ] Student enrollment is validated
- [ ] Upload history is created
- [ ] Statistics are accurate (uploaded, absent, skipped)

### End Semester Retrieval
- [ ] Get End Semester marks works
- [ ] Marks are sorted by regNo
- [ ] Part-wise marks are displayed
- [ ] Total is accurate
- [ ] Attendance status is shown
- [ ] Upload history is accurate

---

## 🔍 View Marks Testing

### Marks Display
- [ ] All enrolled students are shown
- [ ] CAT1 marks are displayed
- [ ] CAT2 marks are displayed
- [ ] SAT marks are displayed
- [ ] Assignment 1 marks are displayed
- [ ] Assignment 2 marks are displayed
- [ ] Attendance percentage is displayed
- [ ] End Semester marks are displayed
- [ ] Total marks are calculated correctly

### Filtering
- [ ] Filter by assessment type works
- [ ] "All Assessments" shows all columns
- [ ] Individual assessment filter shows specific column
- [ ] Table updates correctly on filter change

### Export
- [ ] Export to Excel works
- [ ] CSV file is generated
- [ ] All data is included
- [ ] File name is correct (subjectCode_marks.csv)
- [ ] File downloads automatically

---

## 🔒 Security Testing

### Authentication
- [ ] Unauthenticated requests are rejected
- [ ] Invalid token is rejected
- [ ] Expired token is rejected
- [ ] Token is required for all protected routes

### Authorization
- [ ] Admin-only routes check role
- [ ] Staff cannot access admin routes
- [ ] Admin can access all routes
- [ ] Threshold modification is admin-only
- [ ] Regulation management is admin-only

### Input Validation
- [ ] Email format is validated
- [ ] Required fields are validated
- [ ] Marks range is validated (0-100 for assignments)
- [ ] File format is validated
- [ ] SQL injection is prevented
- [ ] XSS is prevented

### Data Protection
- [ ] Passwords are hashed
- [ ] Sensitive data is not exposed in responses
- [ ] Error messages don't leak sensitive info
- [ ] Database queries are parameterized

---

## 📊 Data Integrity Testing

### Duplicate Prevention
- [ ] Duplicate student enrollment is prevented
- [ ] Duplicate assessment marks are updated, not duplicated
- [ ] Duplicate CO mapping is prevented
- [ ] Duplicate regulation code is rejected
- [ ] Duplicate email is rejected

### Referential Integrity
- [ ] Subject references teacher correctly
- [ ] Enrollment references subject and student correctly
- [ ] Assessment references subject and student correctly
- [ ] Deleted subjects don't break enrollments (if cascade delete)

### Data Consistency
- [ ] Marks are consistent across collections
- [ ] Absentee status matches marks (-1)
- [ ] Total marks match sum of parts
- [ ] Attendance status is consistent

---

## 🚀 Performance Testing

### File Upload
- [ ] Small files (< 1MB) upload quickly
- [ ] Medium files (1-5MB) upload reasonably
- [ ] Large files (> 5MB) are handled or rejected
- [ ] Multiple concurrent uploads work

### Database Queries
- [ ] Subject list loads quickly
- [ ] Student list loads quickly
- [ ] Marks view loads quickly
- [ ] Filters respond quickly

### API Response Time
- [ ] Login responds in < 1 second
- [ ] Subject creation responds in < 2 seconds
- [ ] File upload responds in < 5 seconds
- [ ] Marks retrieval responds in < 3 seconds

---

## 🐛 Error Handling Testing

### Network Errors
- [ ] Server down is handled gracefully
- [ ] Network timeout is handled
- [ ] Connection lost is handled

### Validation Errors
- [ ] Missing required fields show error
- [ ] Invalid data format shows error
- [ ] Out of range values show error
- [ ] Error messages are clear and helpful

### Business Logic Errors
- [ ] SAT eligibility error is clear
- [ ] Duplicate enrollment error is clear
- [ ] Missing CO mapping error is clear
- [ ] Threshold modification error is clear

### File Upload Errors
- [ ] Invalid file format shows error
- [ ] Missing columns show error
- [ ] Invalid data in rows shows error
- [ ] Error details list specific issues

---

## 📱 UI/UX Testing

### Navigation
- [ ] Landing page loads correctly
- [ ] Login redirects to correct dashboard
- [ ] Navbar shows correct links for role
- [ ] Logout works and clears token
- [ ] Back button works correctly

### Forms
- [ ] All form fields are accessible
- [ ] Required fields are marked
- [ ] Validation messages appear
- [ ] Success messages appear
- [ ] Loading states are shown
- [ ] Buttons are disabled during submission

### Responsive Design
- [ ] Desktop view works (1920x1080)
- [ ] Laptop view works (1366x768)
- [ ] Tablet view works (768x1024)
- [ ] Mobile view works (375x667)

### Accessibility
- [ ] Keyboard navigation works
- [ ] Tab order is logical
- [ ] Focus indicators are visible
- [ ] Color contrast is sufficient
- [ ] Screen reader labels are present

---

## 🔄 Integration Testing

### Complete Admin Workflow
- [ ] Login → Create Regulation → Create Subject → Logout
- [ ] Login → View All Subjects → Update Threshold → Logout
- [ ] Login → View Marks → Export Data → Logout

### Complete Staff Workflow
- [ ] Login → Enroll Subject → Upload Students → Logout
- [ ] Login → Upload CAT1 → Upload CAT2 → Logout
- [ ] Login → Create SAT Mapping → Upload SAT → Logout
- [ ] Login → Upload Assignment 1 → Upload Assignment 2 → Logout
- [ ] Login → Create EndSem Mapping → Upload EndSem → Logout
- [ ] Login → View Marks → Export Data → Logout

### Cross-Feature Testing
- [ ] Admin subject → Staff enrollment → Student upload
- [ ] CAT upload → Absentee tracking → SAT eligibility
- [ ] CO mapping → Marks upload → Marks view
- [ ] Multiple subjects → Multiple uploads → Consolidated view

---

## 📝 Test Data

### Sample Users
```
Admin: hod.cse@ssn.edu.in / admin123
Staff: emp001@ssn.edu.in / staff123
```

### Sample Regulation
```
Code: R2024
Name: Regulation 2024
Start Year: 2024
End Year: 2028
Department: CSE
```

### Sample Subject
```
Code: CS201
Name: Data Structures
Regulation: R2024
Academic Year: 2024-2025
Semester: 3
Year Level: 2
Credits: 4
Type: Theory
Threshold: 50
```

### Sample Students (Excel)
```
22CS001 | Rahul Kumar
22CS002 | Sneha Patel
22CS003 | Amit Shah
```

---

## ✅ Testing Status

### Backend
- [ ] All models tested
- [ ] All routes tested
- [ ] All validations tested
- [ ] All error handlers tested
- [ ] All middleware tested

### Frontend
- [ ] All pages tested
- [ ] All components tested
- [ ] All forms tested
- [ ] All API calls tested
- [ ] All error states tested

### Integration
- [ ] Admin workflow tested
- [ ] Staff workflow tested
- [ ] Cross-feature tested
- [ ] End-to-end tested

---

## 🎯 Test Coverage Goals

- [ ] Backend: 80%+ code coverage
- [ ] Frontend: 70%+ code coverage
- [ ] Integration: All critical paths tested
- [ ] E2E: All user workflows tested

---

## 📊 Test Results

### Date: ___________
### Tester: ___________

**Passed**: _____ / _____  
**Failed**: _____ / _____  
**Blocked**: _____ / _____  
**Not Tested**: _____ / _____  

### Critical Issues Found:
1. 
2. 
3. 

### Minor Issues Found:
1. 
2. 
3. 

### Recommendations:
1. 
2. 
3. 

---

**Testing Complete! 🎉**

Use this checklist for every release to ensure quality and reliability.

---

**Version**: 2.0.0  
**Last Updated**: March 2026
