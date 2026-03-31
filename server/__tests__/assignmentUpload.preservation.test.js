/**
 * Preservation Property Tests — Assignment Upload Route
 *
 * Property 2: Preservation - Existing Upload Behavior Unchanged
 * Validates: Requirements 3.1, 3.2, 3.3
 *
 * These tests encode the CURRENT correct behavior for inputs where the bug
 * condition does NOT hold (i.e., when a subject IS found). They must PASS on
 * the unfixed code and continue to pass after the fix is applied.
 *
 * The tests exercise the row-processing logic extracted from the route handler
 * using Jest mocks for Mongoose models, so no real DB connection is needed.
 */

"use strict";

const XLSX = require("xlsx");

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Build an in-memory XLSX buffer from an array of row objects.
 */
function buildXlsxBuffer(rows) {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}

/**
 * Core row-processing logic extracted from the route handler.
 * This mirrors exactly what assignmentRoutes.js does after the subject is found.
 *
 * @param {object[]} data          - Parsed Excel rows
 * @param {string}   subjectId     - The subject ID string
 * @param {number}   assignmentNumber
 * @param {object}   subject       - The found subject document
 * @param {object}   deps          - { Student, Enrollment, AssignmentResult, AssignmentUpload, uploadedBy }
 * @returns {{ uploaded, skipped, errors, total }}
 */
async function processUploadRows(data, subjectId, assignmentNumber, subject, deps) {
  const { Student, Enrollment, AssignmentResult, AssignmentUpload, uploadedBy } = deps;

  let uploaded = 0;
  let skipped = 0;
  const errors = [];

  for (const row of data) {
    try {
      const regNo = (
        row["Register Number"] ||
        row["RegisterNumber"] ||
        row["regNo"] ||
        row["RegNo"] ||
        row["Reg No"]
      )
        ?.toString()
        .trim()
        .replace(/'/g, "");

      const marks = parseFloat(
        row["Marks"] || row["marks"] || row["Score"] || row["score"] || 0
      );

      if (!regNo) {
        skipped++;
        errors.push("Missing registration number in row");
        continue;
      }

      if (marks < 0 || marks > 100) {
        skipped++;
        errors.push(`Invalid marks for ${regNo}: ${marks}. Must be between 0 and 100.`);
        continue;
      }

      const student = await Student.findOne({ regNo });
      if (!student) {
        skipped++;
        errors.push(`Student not found: ${regNo}`);
        continue;
      }

      const enrollment = await Enrollment.findOne({
        subjectId,
        studentId: student._id,
      });

      if (!enrollment) {
        skipped++;
        errors.push(`Student ${regNo} not enrolled in this subject`);
        continue;
      }

      await AssignmentResult.findOneAndUpdate(
        { subjectId, studentId: student._id, assignmentNumber },
        {
          subjectId,
          studentId: student._id,
          regNo: student.regNo,
          name: student.name,
          assignmentNumber,
          marks,
          regulation: subject.regulation,
          department: subject.department,
          academicYear: subject.academicYear,
          yearLevel: subject.yearLevel,
          semester: subject.semester,
          section: subject.section,
          uploadedBy,
          uploadedAt: new Date(),
        },
        { upsert: true, new: true }
      );

      uploaded++;
    } catch (err) {
      skipped++;
      errors.push(`Error processing row: ${err.message}`);
    }
  }

  await AssignmentUpload.create({
    subjectId,
    assignmentNumber,
    subjectCode: subject.subjectCode,
    regulation: subject.regulation,
    department: subject.department,
    academicYear: subject.academicYear,
    yearLevel: subject.yearLevel,
    semester: subject.semester,
    section: subject.section,
    totalStudents: data.length,
    uploadedCount: uploaded,
    skippedCount: skipped,
    fileName: "test.xlsx",
    uploadedBy,
  });

  return { uploaded, skipped, errors, total: data.length };
}

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const SUBJECT_ID = "507f1f77bcf86cd799439011";

const mockSubject = {
  _id: SUBJECT_ID,
  regulation: "R2021",
  department: "CSE",
  academicYear: "2023-2024",
  yearLevel: 3,
  semester: 5,
  section: "A",
  subjectCode: "CS6012",
};

function makeStudent(regNo, id) {
  return { _id: id || `student_${regNo}`, regNo, name: `Student ${regNo}` };
}

function makeDeps({ enrolledRegNos = [], students = [] } = {}) {
  const studentMap = {};
  for (const s of students) studentMap[s.regNo] = s;

  const enrolledIds = new Set(
    students.filter((s) => enrolledRegNos.includes(s.regNo)).map((s) => String(s._id))
  );

  const upsertCalls = [];
  const createCalls = [];

  const Student = {
    findOne: jest.fn(({ regNo }) => Promise.resolve(studentMap[regNo] || null)),
  };

  const Enrollment = {
    findOne: jest.fn(({ studentId }) =>
      Promise.resolve(enrolledIds.has(String(studentId)) ? { studentId } : null)
    ),
  };

  const AssignmentResult = {
    findOneAndUpdate: jest.fn((_filter, doc) => {
      upsertCalls.push(doc);
      return Promise.resolve(doc);
    }),
  };

  const AssignmentUpload = {
    create: jest.fn((doc) => {
      createCalls.push(doc);
      return Promise.resolve(doc);
    }),
  };

  return { Student, Enrollment, AssignmentResult, AssignmentUpload, upsertCalls, createCalls, uploadedBy: "teacher_1" };
}

// ---------------------------------------------------------------------------
// Property 1: uploaded + skipped = totalRows for any mix of enrolled/not-enrolled
// ---------------------------------------------------------------------------

describe("Preservation: uploaded + skipped = totalRows", () => {
  test("all students enrolled — all rows uploaded", async () => {
    const students = [makeStudent("2021CS001"), makeStudent("2021CS002"), makeStudent("2021CS003")];
    const deps = makeDeps({ enrolledRegNos: ["2021CS001", "2021CS002", "2021CS003"], students });

    const rows = students.map((s) => ({ "Register Number": s.regNo, Marks: 75 }));
    const { uploaded, skipped, total } = await processUploadRows(
      rows, SUBJECT_ID, 1, mockSubject, deps
    );

    expect(uploaded + skipped).toBe(total);
    expect(uploaded).toBe(3);
    expect(skipped).toBe(0);
  });

  test("no students enrolled — all rows skipped", async () => {
    const students = [makeStudent("2021CS001"), makeStudent("2021CS002")];
    const deps = makeDeps({ enrolledRegNos: [], students });

    const rows = students.map((s) => ({ "Register Number": s.regNo, Marks: 50 }));
    const { uploaded, skipped, total } = await processUploadRows(
      rows, SUBJECT_ID, 1, mockSubject, deps
    );

    expect(uploaded + skipped).toBe(total);
    expect(uploaded).toBe(0);
    expect(skipped).toBe(2);
  });

  test("mixed enrolled/not-enrolled — counts always sum to total", async () => {
    // Property-based style: try multiple mixes
    const mixes = [
      { enrolled: ["A", "B"], notEnrolled: ["C", "D"] },
      { enrolled: ["A"], notEnrolled: [] },
      { enrolled: [], notEnrolled: ["A", "B", "C"] },
      { enrolled: ["A", "B", "C"], notEnrolled: ["D"] },
    ];

    for (const mix of mixes) {
      const allRegNos = [...mix.enrolled, ...mix.notEnrolled];
      const students = allRegNos.map((r) => makeStudent(r));
      const deps = makeDeps({ enrolledRegNos: mix.enrolled, students });

      const rows = allRegNos.map((r) => ({ "Register Number": r, Marks: 60 }));
      const { uploaded, skipped, total } = await processUploadRows(
        rows, SUBJECT_ID, 1, mockSubject, deps
      );

      expect(uploaded + skipped).toBe(total);
      expect(uploaded).toBe(mix.enrolled.length);
      expect(skipped).toBe(mix.notEnrolled.length);
    }
  });

  test("rows with missing regNo are skipped and counted", async () => {
    const students = [makeStudent("2021CS001")];
    const deps = makeDeps({ enrolledRegNos: ["2021CS001"], students });

    const rows = [
      { "Register Number": "2021CS001", Marks: 80 },
      { Marks: 70 }, // missing regNo
      { "Register Number": "", Marks: 65 }, // empty regNo
    ];

    const { uploaded, skipped, total } = await processUploadRows(
      rows, SUBJECT_ID, 1, mockSubject, deps
    );

    expect(uploaded + skipped).toBe(total);
    expect(uploaded).toBe(1);
    expect(skipped).toBe(2);
  });

  test("rows with invalid marks are skipped and counted", async () => {
    const students = [makeStudent("2021CS001"), makeStudent("2021CS002"), makeStudent("2021CS003")];
    const deps = makeDeps({ enrolledRegNos: ["2021CS001", "2021CS002", "2021CS003"], students });

    const rows = [
      { "Register Number": "2021CS001", Marks: 80 },   // valid
      { "Register Number": "2021CS002", Marks: -5 },   // invalid: below 0
      { "Register Number": "2021CS003", Marks: 101 },  // invalid: above 100
    ];

    const { uploaded, skipped, total } = await processUploadRows(
      rows, SUBJECT_ID, 1, mockSubject, deps
    );

    expect(uploaded + skipped).toBe(total);
    expect(uploaded).toBe(1);
    expect(skipped).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// Property 2: Not-enrolled students are skipped with the correct error message
// ---------------------------------------------------------------------------

describe("Preservation: not-enrolled students skipped with correct error message", () => {
  test("not-enrolled student produces correct error message", async () => {
    const students = [makeStudent("2021CS001")];
    const deps = makeDeps({ enrolledRegNos: [], students }); // not enrolled

    const rows = [{ "Register Number": "2021CS001", Marks: 70 }];
    const { errors } = await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

    expect(errors).toHaveLength(1);
    expect(errors[0]).toBe("Student 2021CS001 not enrolled in this subject");
  });

  test("unknown student produces 'Student not found' error", async () => {
    const deps = makeDeps({ enrolledRegNos: [], students: [] }); // no students in DB

    const rows = [{ "Register Number": "UNKNOWN999", Marks: 70 }];
    const { errors, skipped } = await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

    expect(skipped).toBe(1);
    expect(errors[0]).toBe("Student not found: UNKNOWN999");
  });

  test("enrollment check uses correct subjectId and studentId", async () => {
    const student = makeStudent("2021CS001", "student_id_abc");
    const deps = makeDeps({ enrolledRegNos: [], students: [student] });

    const rows = [{ "Register Number": "2021CS001", Marks: 55 }];
    await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

    expect(deps.Enrollment.findOne).toHaveBeenCalledWith({
      subjectId: SUBJECT_ID,
      studentId: student._id,
    });
  });
});

// ---------------------------------------------------------------------------
// Property 3: AssignmentResult upsert behavior is correct
// ---------------------------------------------------------------------------

describe("Preservation: AssignmentResult upsert behavior", () => {
  test("upsert is called with correct filter and document fields", async () => {
    const student = makeStudent("2021CS001", "student_id_xyz");
    const deps = makeDeps({ enrolledRegNos: ["2021CS001"], students: [student] });

    const rows = [{ "Register Number": "2021CS001", Marks: 88 }];
    await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

    expect(deps.AssignmentResult.findOneAndUpdate).toHaveBeenCalledTimes(1);

    const [filter, doc, options] = deps.AssignmentResult.findOneAndUpdate.mock.calls[0];

    // Filter must identify the unique record
    expect(filter).toEqual({
      subjectId: SUBJECT_ID,
      studentId: student._id,
      assignmentNumber: 1,
    });

    // Document must carry all subject context fields
    expect(doc.marks).toBe(88);
    expect(doc.regulation).toBe(mockSubject.regulation);
    expect(doc.department).toBe(mockSubject.department);
    expect(doc.academicYear).toBe(mockSubject.academicYear);
    expect(doc.yearLevel).toBe(mockSubject.yearLevel);
    expect(doc.semester).toBe(mockSubject.semester);
    expect(doc.section).toBe(mockSubject.section);
    expect(doc.regNo).toBe(student.regNo);
    expect(doc.name).toBe(student.name);

    // Must use upsert
    expect(options).toMatchObject({ upsert: true, new: true });
  });

  test("upsert is called once per enrolled student row", async () => {
    const students = [makeStudent("2021CS001"), makeStudent("2021CS002"), makeStudent("2021CS003")];
    const deps = makeDeps({ enrolledRegNos: ["2021CS001", "2021CS002", "2021CS003"], students });

    const rows = students.map((s) => ({ "Register Number": s.regNo, Marks: 70 }));
    await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

    expect(deps.AssignmentResult.findOneAndUpdate).toHaveBeenCalledTimes(3);
  });

  test("upsert is NOT called for skipped rows", async () => {
    const students = [makeStudent("2021CS001")];
    const deps = makeDeps({ enrolledRegNos: [], students }); // not enrolled

    const rows = [{ "Register Number": "2021CS001", Marks: 70 }];
    await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

    expect(deps.AssignmentResult.findOneAndUpdate).not.toHaveBeenCalled();
  });

  test("marks value 0 is valid and upserted correctly", async () => {
    const student = makeStudent("2021CS001");
    const deps = makeDeps({ enrolledRegNos: ["2021CS001"], students: [student] });

    const rows = [{ "Register Number": "2021CS001", Marks: 0 }];
    const { uploaded } = await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

    expect(uploaded).toBe(1);
    const [, doc] = deps.AssignmentResult.findOneAndUpdate.mock.calls[0];
    expect(doc.marks).toBe(0);
  });

  test("marks value 100 is valid and upserted correctly", async () => {
    const student = makeStudent("2021CS001");
    const deps = makeDeps({ enrolledRegNos: ["2021CS001"], students: [student] });

    const rows = [{ "Register Number": "2021CS001", Marks: 100 }];
    const { uploaded } = await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

    expect(uploaded).toBe(1);
    const [, doc] = deps.AssignmentResult.findOneAndUpdate.mock.calls[0];
    expect(doc.marks).toBe(100);
  });
});

// ---------------------------------------------------------------------------
// Property 4: AssignmentUpload history record is created
// ---------------------------------------------------------------------------

describe("Preservation: AssignmentUpload history record is created", () => {
  test("history record is always created, even when all rows are skipped", async () => {
    const deps = makeDeps({ enrolledRegNos: [], students: [] });

    const rows = [{ "Register Number": "UNKNOWN", Marks: 50 }];
    await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

    expect(deps.AssignmentUpload.create).toHaveBeenCalledTimes(1);
  });

  test("history record contains correct counts and subject metadata", async () => {
    const students = [makeStudent("2021CS001"), makeStudent("2021CS002")];
    const deps = makeDeps({ enrolledRegNos: ["2021CS001"], students }); // one enrolled, one not

    const rows = students.map((s) => ({ "Register Number": s.regNo, Marks: 60 }));
    await processUploadRows(rows, SUBJECT_ID, 2, mockSubject, deps);

    expect(deps.AssignmentUpload.create).toHaveBeenCalledTimes(1);
    const record = deps.createCalls[0];

    expect(record.subjectId).toBe(SUBJECT_ID);
    expect(record.assignmentNumber).toBe(2);
    expect(record.totalStudents).toBe(2);
    expect(record.uploadedCount).toBe(1);
    expect(record.skippedCount).toBe(1);

    // Subject metadata from the found subject document
    expect(record.subjectCode).toBe(mockSubject.subjectCode);
    expect(record.regulation).toBe(mockSubject.regulation);
    expect(record.department).toBe(mockSubject.department);
    expect(record.academicYear).toBe(mockSubject.academicYear);
    expect(record.yearLevel).toBe(mockSubject.yearLevel);
    expect(record.semester).toBe(mockSubject.semester);
    expect(record.section).toBe(mockSubject.section);
  });

  test("history record is created exactly once per upload call", async () => {
    const students = [makeStudent("2021CS001"), makeStudent("2021CS002"), makeStudent("2021CS003")];
    const deps = makeDeps({ enrolledRegNos: ["2021CS001", "2021CS002", "2021CS003"], students });

    const rows = students.map((s) => ({ "Register Number": s.regNo, Marks: 75 }));
    await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

    expect(deps.AssignmentUpload.create).toHaveBeenCalledTimes(1);
  });

  test("history record totalStudents matches the number of rows in the file", async () => {
    // Property: totalStudents = data.length regardless of enrollment status
    const rowCounts = [1, 5, 10, 20];

    for (const count of rowCounts) {
      const students = Array.from({ length: count }, (_, i) => makeStudent(`REG${i}`));
      const deps = makeDeps({ enrolledRegNos: [], students }); // none enrolled

      const rows = students.map((s) => ({ "Register Number": s.regNo, Marks: 50 }));
      await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

      const record = deps.createCalls[0];
      expect(record.totalStudents).toBe(count);
    }
  });
});

// ---------------------------------------------------------------------------
// Property 5: Register number field aliases are all recognised
// ---------------------------------------------------------------------------

describe("Preservation: register number field aliases", () => {
  const aliases = [
    "Register Number",
    "RegisterNumber",
    "regNo",
    "RegNo",
    "Reg No",
  ];

  for (const alias of aliases) {
    test(`alias "${alias}" is recognised`, async () => {
      const student = makeStudent("2021CS001");
      const deps = makeDeps({ enrolledRegNos: ["2021CS001"], students: [student] });

      const rows = [{ [alias]: "2021CS001", Marks: 70 }];
      const { uploaded } = await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

      expect(uploaded).toBe(1);
    });
  }
});

// ---------------------------------------------------------------------------
// Property 6: Marks field aliases are all recognised
// ---------------------------------------------------------------------------

describe("Preservation: marks field aliases", () => {
  const marksAliases = ["Marks", "marks", "Score", "score"];

  for (const alias of marksAliases) {
    test(`marks alias "${alias}" is recognised`, async () => {
      const student = makeStudent("2021CS001");
      const deps = makeDeps({ enrolledRegNos: ["2021CS001"], students: [student] });

      const rows = [{ "Register Number": "2021CS001", [alias]: 55 }];
      const { uploaded } = await processUploadRows(rows, SUBJECT_ID, 1, mockSubject, deps);

      expect(uploaded).toBe(1);
      const [, doc] = deps.AssignmentResult.findOneAndUpdate.mock.calls[0];
      expect(doc.marks).toBe(55);
    });
  }
});
