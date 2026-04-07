const mongoose = require('mongoose');

const feedbackAnalysisSchema = new mongoose.Schema({
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BaseSubject',
    required: true
  },
  subjectCode: {
    type: String,
    required: true
  },
  subjectName: {
    type: String,
    required: true
  },
  regulation: {
    type: String,
    default: 'Unknown'
  },
  department: {
    type: String,
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher',
    required: true
  },
  uploadedByName: {
    type: String,
    required: true
  },
  studentCount: {
    type: Number,
    required: true
  },
  topicsAnalyzed: {
    type: Number,
    required: true
  },
  highPriorityIssues: {
    type: Number,
    default: 0
  },
  mediumPriorityIssues: {
    type: Number,
    default: 0
  },
  positiveInsights: {
    type: Number,
    default: 0
  },
  overallStats: {
    avgDifficulty: Number,
    avgUnderstanding: Number,
    avgInterest: Number,
    avgTimeSpent: Number
  },
  summarizedRecommendations: {
    critical: String,
    improvements: String,
    strengths: String
  },
  analysis: {
    recommendations: [{
      topic: String,
      severity: String,
      issue: String,
      recommendation: String,
      impact: String,
      metrics: String,
      actionItems: [String]
    }],
    summary: String,
    totalTopics: Number,
    totalStudents: Number,
    overallStats: Object,
    topicBreakdown: Object,
    analysisMetadata: Object
  },
  rawFeedbackData: [{
    Student_ID: String,
    Subject_Code: String,
    Topic_Name: String,
    Difficulty_Rating: Number,
    Understanding_Rating: Number,
    Interest_Rating: Number,
    Time_Spent_Hours: Number,
    Feedback_Text: String,
    Semester: Number,
    Academic_Year: String
  }],
  status: {
    type: String,
    enum: ['processing', 'completed', 'failed'],
    default: 'completed'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
feedbackAnalysisSchema.index({ department: 1, createdAt: -1 });
feedbackAnalysisSchema.index({ subjectId: 1, createdAt: -1 });
feedbackAnalysisSchema.index({ uploadedBy: 1, createdAt: -1 });

// Update the updatedAt field before saving
feedbackAnalysisSchema.pre('save', function() {
  this.updatedAt = Date.now();
});

module.exports = mongoose.model('FeedbackAnalysis', feedbackAnalysisSchema);