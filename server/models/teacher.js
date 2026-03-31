const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    validate: {
      validator: function(v) {
        return /@ssn\.edu\.in$/.test(v);
      },
      message: props => `${props.value} is not a valid SSN email! Only @ssn.edu.in emails are allowed.`
    }
  },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ["admin", "staff"], // admin = HOD, staff = teacher
    default: "staff" 
  },
  department: { type: String, required: true }, // CSE, ECE, EEE, MECH, etc.
  employeeId: { type: String, unique: true, sparse: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Teacher", teacherSchema);
