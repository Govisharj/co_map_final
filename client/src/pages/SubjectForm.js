import React, { useState } from "react";
import axios from "axios";

function SubjectForm() {
  const [form, setForm] = useState({});
  const [subjectId, setSubjectId] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const createSubject = async () => {
    console.log("Button clicked");
    console.log("Form data:", form);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/create-subject",
        form
      );

      console.log("Response:", res.data);

      setSubjectId(res.data._id);
      alert("Subject Ready");

    } catch (error) {
      console.error("Error:", error);
    }
  };


  return (
    <div>
      <h2>Enter Subject Details</h2>

      <input name="college" placeholder="College" onChange={handleChange} />
      <input name="semester" placeholder="Semester" onChange={handleChange} />
      <input name="yearLevel" placeholder="Year Level (1-4)" onChange={handleChange} />
      <input name="academicYear" placeholder="Academic Year (2025)" onChange={handleChange} />
      <input name="subjectCode" placeholder="Subject Code" onChange={handleChange} />
      <input name="subjectName" placeholder="Subject Name" onChange={handleChange} />
      <input name="credits" placeholder="Credits" onChange={handleChange} />

      <select name="section" onChange={handleChange}>
        <option value="">Select Section</option>
        <option value="A">A</option>
        <option value="B">B</option>
        <option value="C">C</option>
      </select>

      <br /><br />
      <button onClick={createSubject}>Create Subject</button>

      {/* 👇 VERY IMPORTANT */}
      {subjectId && <UploadStudents subjectId={subjectId} />}
    </div>
  );
}


// ==========================================
// 🔹 ADD THIS COMPONENT BELOW SubjectForm
// ==========================================

function UploadStudents({ subjectId }) {

  const handleFile = async (e) => {
    const formData = new FormData();
    formData.append("file", e.target.files[0]);

    await axios.post(
      `http://localhost:5000/api/upload-students/${subjectId}`,
      formData
    );

    alert("Students Uploaded");
  };

  return (
    <div>
      <h3>Upload Student Excel</h3>
      <input type="file" onChange={handleFile} />
    </div>
  );
}

export default SubjectForm;
