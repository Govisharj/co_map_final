const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const Teacher = require("./models/teacher");
const { JWT_SECRET } = require("./middleware/auth");

// 🔹 Import Routes
const subjectRoutes = require("./routes/subjectRoutes");
const studentRoutes = require("./routes/studentRoutes");
const regulationRoutes = require("./routes/regulationRoutes");
const assessmentRoutes = require("./routes/assessmentRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const satRoutes = require("./routes/satRoutes");
const catRoutes = require("./routes/catRoutes");
const catMarksRoutes = require("./routes/catMarksRoutes");
const labMarksRoutes = require("./routes/labMarksRoutes");
const endSemRoutes = require("./routes/endSemRoutes");
const baseSubjectRoutes = require("./routes/baseSubjectRoutes");
const staffSubjectRoutes = require("./routes/staffSubjectRoutes");
const regulationQuestionTemplateRoutes = require("./routes/regulationQuestionTemplateRoutes_new");
const coAttainmentRoutes = require("./routes/coAttainmentRoutes");
const testRoutes = require("./routes/testRoutes");
const simpleTestRoutes = require("./routes/simpleTestRoutes");
const feedbackAnalysisRoutes = require("./routes/feedbackAnalysis");

const app = express();

// 🔹 Middleware
app.use(express.json());
app.use(cors());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.path} - ${new Date().toISOString()}`);
  if (req.path.includes('upload-cat')) {
    console.log(`🚨 CAT UPLOAD REQUEST DETECTED: ${req.method} ${req.originalUrl}`);
    console.log(`🚨 Headers:`, req.headers);
  }
  if (req.path.includes('sat')) {
    console.log(`🎯 SAT REQUEST DETECTED: ${req.method} ${req.originalUrl}`);
  }
  next();
});

console.log("Starting server...");

// 🔹 MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(async () => {
    console.log("✅ MongoDB Connected");
    // Legacy DBs had a unique index on `regulation` only, which blocks a second template
    // (e.g. CAT after ENDSEM). Only { regulation, examType } should be unique.
    try {
      const coll = mongoose.connection.collection("regulationquestiontemplates");
      try {
        await coll.dropIndex("regulation_1");
        console.log("✅ Dropped legacy index regulation_1");
      } catch (dropErr) {
        if (dropErr.code !== 27 && dropErr.codeName !== "IndexNotFound") {
          console.warn("⚠️ dropIndex regulation_1:", dropErr.message);
        }
      }
      const RegulationQuestionTemplate = require("./models/RegulationQuestionTemplate");
      await RegulationQuestionTemplate.syncIndexes();
      console.log("✅ RegulationQuestionTemplate indexes synced");
    } catch (err) {
      console.error("⚠️ RegulationQuestionTemplate index sync:", err.message);
    }
  })
  .catch((err) => console.log("❌ MongoDB Error:", err));




// =====================================================
// 🔹 REGISTER API (Admin can create staff)
// =====================================================
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body;

    // Validate SSN email
    if (!/@ssn\.edu\.in$/.test(email)) {
      return res.status(400).json({ 
        message: "Only SSN email addresses (@ssn.edu.in) are allowed" 
      });
    }

    // Check if user already exists
    const existingUser = await Teacher.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const teacher = await Teacher.create({
      name,
      email,
      password: hashedPassword,
      role: role || "staff",
      department
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        role: teacher.role,
        department: teacher.department
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ 
      message: error.message || "Server error during registration" 
    });
  }
});


// =====================================================
// 🔹 LOGIN API with JWT (supports both hashed and plain text passwords)
// =====================================================
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate SSN email
    if (!/@ssn\.edu\.in$/.test(email)) {
      return res.status(400).json({ 
        message: "Only SSN email addresses (@ssn.edu.in) are allowed" 
      });
    }

    const user = await Teacher.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Check if user is active
    if (user.isActive === false) {
      return res.status(403).json({ message: "Account is deactivated. Contact admin." });
    }

    // Try bcrypt comparison first (for hashed passwords)
    let isMatch = false;
    try {
      isMatch = await bcrypt.compare(password, user.password);
    } catch (err) {
      // If bcrypt fails, it might be a plain text password
      isMatch = false;
    }

    // If bcrypt didn't match, try plain text comparison (for backward compatibility)
    if (!isMatch && user.password === password) {
      isMatch = true;
      console.log("⚠️  Warning: User logged in with plain text password. Consider hashing it.");
    }

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user._id,
        name: user.name || "User",
        email: user.email, 
        role: user.role,
        department: user.department 
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name || "User",
        email: user.email,
        role: user.role,
        department: user.department || "N/A"
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error during login" });
  }
});


// =====================================================
// 🔹 USE ROUTES
// =====================================================
// 🔹 USE ROUTES - CAT MARKS FIRST TO AVOID CONFLICTS
// =====================================================
console.log("🔧 Registering routes...");
app.use("/api", regulationQuestionTemplateRoutes);
console.log("✅ RegulationQuestionTemplate routes registered FIRST");
app.use("/api", catMarksRoutes);  // FIRST - highest priority
console.log("✅ CAT Marks routes registered");
app.use("/api", labMarksRoutes);
console.log("✅ Lab Marks routes registered");
app.use("/api", subjectRoutes);
console.log("✅ Subject routes registered");
app.use("/api", studentRoutes);
console.log("✅ Student routes registered");
app.use("/api", regulationRoutes);
console.log("✅ Regulation routes registered");
app.use("/api", assessmentRoutes);
console.log("✅ Assessment routes registered");
app.use("/api", assignmentRoutes);
console.log("✅ Assignment routes registered");
app.use("/api", satRoutes);
console.log("✅ SAT routes registered");
app.use("/api", catRoutes);
console.log("✅ CAT routes registered");
app.use("/api", endSemRoutes);
console.log("✅ EndSem routes registered");
app.use("/api", baseSubjectRoutes);
console.log("✅ BaseSubject routes registered");
app.use("/api", staffSubjectRoutes);
console.log("✅ StaffSubject routes registered");
app.use("/api", coAttainmentRoutes);
console.log("✅ CO Attainment routes registered");
app.use("/api", testRoutes);
console.log("✅ Test routes registered");
app.use("/api", simpleTestRoutes);
console.log("✅ Simple test routes registered");
app.use("/api/feedback-analysis", feedbackAnalysisRoutes);
console.log("✅ Feedback Analysis routes registered");

// Test routes for debugging
app.get('/test', (req, res) => {
  console.log('🧪 Test route hit!');
  res.send('<h1>Server is working!</h1><button onclick="testAPI()">Test API</button><script>async function testAPI(){try{const res=await fetch("/api/cat-test");const data=await res.json();alert(JSON.stringify(data));}catch(e){alert("Error: "+e.message);}}</script>');
});

// Direct upload test route
app.post('/api/direct-upload-test', (req, res) => {
  console.log('🧪 Direct upload test route hit!');
  res.json({ message: 'Direct upload test working!' });
});

// Debug route to check templates
app.get('/api/debug-templates', async (req, res) => {
  try {
    const RegulationQuestionTemplate = require("./models/RegulationQuestionTemplate");
    const templates = await RegulationQuestionTemplate.find({});
    console.log('🔍 All templates in database:', templates.map(t => ({ 
      _id: t._id, 
      regulation: t.regulation, 
      examType: t.examType,
      partsCount: t.parts?.length || 0
    })));
    res.json({ 
      message: 'Templates found', 
      count: templates.length,
      templates: templates.map(t => ({ 
        _id: t._id, 
        regulation: t.regulation, 
        examType: t.examType,
        partsCount: t.parts?.length || 0
      }))
    });
  } catch (error) {
    console.error('❌ Error fetching templates:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/health', (req, res) => {
  console.log('❤️ Health check hit!');
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Direct SAT test route
app.get('/api/sat-test-direct', (req, res) => {
  console.log('🎯 Direct SAT test route hit!');
  res.json({ message: 'Direct SAT route working!', timestamp: new Date().toISOString() });
});


// =====================================================
// 🔹 Default Route
// =====================================================
app.get("/", (req, res) => {
  res.json({
    message: "Smart Curriculum Mapping System API",
    version: "1.0.0",
    status: "running"
  });
});


// =====================================================
// 🔹 Start Server
// =====================================================
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
