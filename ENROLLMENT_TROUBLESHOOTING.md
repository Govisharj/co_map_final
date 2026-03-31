# Enrollment Troubleshooting Guide

## Error: E11000 duplicate key error

### What This Means
You're trying to enroll a subject with a section that you've already enrolled. The system prevents duplicate enrollments to maintain data integrity.

### Example Error
```
E11000 duplicate key error collection: curriculum_mapping.staffsubjects 
index: baseSubject_1_staffId_1_section_1 dup key: 
{ baseSubject: ObjectId('...'), staffId: ObjectId('...'), section: "A" }
```

This means you already have this subject enrolled for section "A".

## Solutions

### Solution 1: Enroll a Different Section
If you want to teach the same subject to multiple sections:
1. Go to "Enroll New Subject"
2. Select the same subject
3. Enter a DIFFERENT section (e.g., B, C, D)
4. Submit

### Solution 2: Enroll Multiple Sections at Once
You can enroll multiple sections in one go:
1. Go to "Enroll New Subject"
2. Select the subject
3. In the Section field, enter: `B,C,D` (comma-separated)
4. Submit - this creates 3 separate enrollments

### Solution 3: Delete Existing Enrollment
If you want to re-enroll the same section:

#### Step 1: Check Current Enrollments
```bash
cd server
node scripts/checkCurrentEnrollments.js
```

This shows all your enrollments with their IDs.

#### Step 2: Delete Specific Enrollment
```bash
node scripts/deleteSpecificEnrollment.js <staffSubjectId>
```

Replace `<staffSubjectId>` with the ID from step 1.

#### Step 3: Re-enroll
Now you can enroll the subject again with the same section.

## Understanding the System

### How Sections Work
- Each section is a SEPARATE subject enrollment
- Each section has its own:
  - Student list
  - CAT marks
  - SAT marks
  - Assignment marks
  - End Sem marks

### What's Allowed
✅ Same staff, same subject, DIFFERENT sections (A, B, C)
✅ Different staff, same subject, SAME section
✅ Same staff, different subjects, SAME section

### What's NOT Allowed
❌ Same staff, same subject, SAME section (duplicate)

## Common Scenarios

### Scenario 1: Teaching Multiple Sections
**Goal**: Teach CS101 to sections A, B, and C

**Method 1** (Recommended):
- Enroll once with sections: `A,B,C`
- Creates 3 separate enrollments

**Method 2**:
- Enroll CS101 with section A
- Enroll CS101 with section B
- Enroll CS101 with section C

### Scenario 2: Made a Mistake
**Problem**: Enrolled wrong section or wrong subject

**Solution**:
1. Check enrollments: `node scripts/checkCurrentEnrollments.js`
2. Delete wrong enrollment: `node scripts/deleteSpecificEnrollment.js <id>`
3. Enroll again with correct details

### Scenario 3: Want to Change Section Name
**Problem**: Enrolled as section "A" but want "Section-A"

**Solution**:
1. Delete existing enrollment
2. Enroll again with new section name

## Checking Your Enrollments

### Via Script
```bash
cd server
node scripts/checkCurrentEnrollments.js
```

Shows:
- All your enrolled subjects
- Section for each enrollment
- Student count
- Active status

### Via Dashboard
- Go to Staff Dashboard
- View "My Enrolled Subjects"
- Each card shows: Subject Code - Section X

## Database Structure

### Unique Index
```javascript
{ baseSubject: 1, staffId: 1, section: 1 }
```

This ensures:
- You can't enroll the same subject with the same section twice
- You CAN enroll the same subject with different sections
- Different staff CAN enroll the same subject with the same section

## Need Help?

### Check What You Have
```bash
node scripts/checkCurrentEnrollments.js
```

### Delete an Enrollment
```bash
node scripts/deleteSpecificEnrollment.js <id>
```

### View All Base Subjects (Admin Created)
Check with your admin what subjects are available to enroll.

## Tips

1. **Plan Your Sections**: Decide which sections you'll teach before enrolling
2. **Use Multi-Section**: Enroll multiple sections at once (A,B,C)
3. **Check First**: Run checkCurrentEnrollments.js before enrolling
4. **Section Names**: Use consistent naming (A, B, C or Section-A, Section-B)
5. **Case Insensitive**: Sections are converted to uppercase (a → A)
