import React, { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import "../styles/Regulations.css";

function Regulations() {
  const token = localStorage.getItem("token");
  const [regulations, setRegulations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    code: "",
    name: "",
    startYear: "",
    endYear: "",
    department: "",
    description: ""
  });

  useEffect(() => {
    fetchRegulations();
  }, []);

  const fetchRegulations = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/regulations", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRegulations(res.data);
    } catch (error) {
      console.error("Error fetching regulations:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/regulations", form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Regulation created successfully");
      setShowForm(false);
      setForm({
        code: "",
        name: "",
        startYear: "",
        endYear: "",
        department: "",
        description: ""
      });
      fetchRegulations();
    } catch (error) {
      alert(error.response?.data?.message || "Error creating regulation");
    }
  };

  return (
    <div className="regulations-container">
      <Navbar />
      <div className="regulations-content">
        <div className="regulations-header">
          <h2>Regulation Management</h2>
          <button onClick={() => setShowForm(!showForm)} className="add-btn">
            {showForm ? "Cancel" : "+ Add New Regulation"}
          </button>
        </div>

        {showForm && (
          <div className="form-container">
            <h3>Create New Regulation</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Regulation Code *</label>
                  <input
                    placeholder="e.g., R2023"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Regulation Name *</label>
                  <input
                    placeholder="e.g., Regulation 2023"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Start Year *</label>
                  <input
                    type="number"
                    placeholder="e.g., 2023"
                    value={form.startYear}
                    onChange={(e) => setForm({ ...form, startYear: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>End Year</label>
                  <input
                    type="number"
                    placeholder="e.g., 2027"
                    value={form.endYear}
                    onChange={(e) => setForm({ ...form, endYear: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Department *</label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    required
                  >
                    <option value="">Select Department</option>
                    <option value="CSE">Computer Science and Engineering</option>
                    <option value="ECE">Electronics and Communication Engineering</option>
                    <option value="EEE">Electrical and Electronics Engineering</option>
                    <option value="MECH">Mechanical Engineering</option>
                    <option value="CIVIL">Civil Engineering</option>
                    <option value="IT">Information Technology</option>
                    <option value="BME">Biomedical Engineering</option>
                    <option value="CHEM">Chemical Engineering</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <input
                    placeholder="Brief description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
              </div>

              <button type="submit" className="submit-btn">
                Create Regulation
              </button>
            </form>
          </div>
        )}

        <div className="regulations-list">
          <h3>Existing Regulations</h3>
          <div className="regulations-grid">
            {regulations.map((reg) => (
              <div key={reg._id} className="regulation-card">
                <div className="regulation-header">
                  <h4>{reg.code}</h4>
                  <span className={`status ${reg.isActive ? "active" : "inactive"}`}>
                    {reg.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="regulation-name">{reg.name}</p>
                <p className="regulation-dept">{reg.department}</p>
                <p className="regulation-years">
                  {reg.startYear} - {reg.endYear || "Present"}
                </p>
                {reg.description && (
                  <p className="regulation-desc">{reg.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Regulations;
