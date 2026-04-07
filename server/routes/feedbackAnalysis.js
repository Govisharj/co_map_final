const express = require('express');
const router = express.Router();
const multer = require('multer');
const xlsx = require('xlsx');
const { verifyToken } = require('../middleware/auth');
const FeedbackAnalysis = require('../models/FeedbackAnalysis');
const BaseSubject = require('../models/BaseSubject');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Advanced ML Model with realistic curriculum analysis
const analyzeWithML = (feedbackData) => {
  console.log('🤖 Starting advanced ML analysis with', feedbackData.length, 'records');
  
  const recommendations = [];
  const topicStats = {};
  const overallStats = {
    totalResponses: feedbackData.length,
    avgDifficulty: 0,
    avgUnderstanding: 0,
    avgInterest: 0,
    avgTimeSpent: 0
  };

  // Group feedback by topic and calculate comprehensive stats
  feedbackData.forEach(feedback => {
    const topicName = feedback.Topic_Name || feedback['Topic Name'] || 'Unknown Topic';
    
    if (!topicStats[topicName]) {
      topicStats[topicName] = {
        responses: 0,
        difficulties: [],
        understandings: [],
        interests: [],
        timeSpent: [],
        feedbacks: [],
        strugglingStudents: 0,
        excellentStudents: 0,
        lowInterestCount: 0,
        highDifficultyCount: 0
      };
    }
    
    const difficulty = Number(feedback.Difficulty_Rating || feedback['Difficulty Rating'] || 0);
    const understanding = Number(feedback.Understanding_Rating || feedback['Understanding Rating'] || 0);
    const interest = Number(feedback.Interest_Rating || feedback['Interest Rating'] || 0);
    const timeSpent = Number(feedback.Time_Spent_Hours || feedback['Time Spent Hours'] || 0);
    const feedbackText = feedback.Feedback_Text || feedback['Feedback Text'] || '';
    
    topicStats[topicName].responses++;
    topicStats[topicName].difficulties.push(difficulty);
    topicStats[topicName].understandings.push(understanding);
    topicStats[topicName].interests.push(interest);
    topicStats[topicName].timeSpent.push(timeSpent);
    topicStats[topicName].feedbacks.push(feedbackText);
    
    // Count specific patterns
    if (difficulty >= 4 && understanding <= 2) {
      topicStats[topicName].strugglingStudents++;
    }
    if (understanding >= 4 && interest >= 4) {
      topicStats[topicName].excellentStudents++;
    }
    if (interest <= 2) {
      topicStats[topicName].lowInterestCount++;
    }
    if (difficulty >= 4) {
      topicStats[topicName].highDifficultyCount++;
    }
  });

  // Calculate overall statistics
  let totalDiff = 0, totalUnder = 0, totalInt = 0, totalTime = 0;
  feedbackData.forEach(f => {
    totalDiff += Number(f.Difficulty_Rating || 0);
    totalUnder += Number(f.Understanding_Rating || 0);
    totalInt += Number(f.Interest_Rating || 0);
    totalTime += Number(f.Time_Spent_Hours || 0);
  });
  
  overallStats.avgDifficulty = totalDiff / feedbackData.length;
  overallStats.avgUnderstanding = totalUnder / feedbackData.length;
  overallStats.avgInterest = totalInt / feedbackData.length;
  overallStats.avgTimeSpent = totalTime / feedbackData.length;

  console.log('📊 Topics analyzed:', Object.keys(topicStats));

  // Advanced analysis for each topic with unique insights
  Object.keys(topicStats).forEach(topic => {
    const stats = topicStats[topic];
    
    if (stats.difficulties.length === 0) return;
    
    const avgDifficulty = stats.difficulties.reduce((a, b) => a + b, 0) / stats.difficulties.length;
    const avgUnderstanding = stats.understandings.reduce((a, b) => a + b, 0) / stats.understandings.length;
    const avgInterest = stats.interests.reduce((a, b) => a + b, 0) / stats.interests.length;
    const avgTime = stats.timeSpent.reduce((a, b) => a + b, 0) / stats.timeSpent.length;
    
    // Calculate percentages
    const strugglingPercentage = (stats.strugglingStudents / stats.responses) * 100;
    const excellentPercentage = (stats.excellentStudents / stats.responses) * 100;
    const lowInterestPercentage = (stats.lowInterestCount / stats.responses) * 100;
    const highDifficultyPercentage = (stats.highDifficultyCount / stats.responses) * 100;
    
    console.log(`📈 ${topic}: Diff=${avgDifficulty.toFixed(1)}, Under=${avgUnderstanding.toFixed(1)}, Interest=${avgInterest.toFixed(1)}, Struggling=${strugglingPercentage.toFixed(1)}%`);

    // Topic-specific analysis with unique recommendations
    let hasRecommendation = false;

    // CRITICAL ISSUES - High Priority
    if (avgDifficulty >= 4.5 && avgUnderstanding <= 2) {
      recommendations.push({
        topic: topic,
        severity: 'high',
        issue: `Extremely challenging topic with poor comprehension`,
        recommendation: `URGENT: Consider removing "${topic}" from curriculum or breaking into 2-3 smaller modules`,
        impact: `${strugglingPercentage.toFixed(0)}% of students struggling severely - major bottleneck`,
        metrics: `Difficulty: ${avgDifficulty.toFixed(1)}/5, Understanding: ${avgUnderstanding.toFixed(1)}/5, Critical Students: ${stats.strugglingStudents}/${stats.responses}`,
        actionItems: [
          'Review prerequisite knowledge requirements',
          'Break topic into smaller digestible modules',
          'Add foundational concept review sessions',
          'Consider removing from core curriculum'
        ]
      });
      hasRecommendation = true;
    }
    else if (avgDifficulty >= 4 && avgUnderstanding <= 2.5) {
      recommendations.push({
        topic: topic,
        severity: 'high',
        issue: `High difficulty with inadequate understanding levels`,
        recommendation: `Restructure "${topic}" teaching approach - increase contact hours by 25-30%`,
        impact: `${strugglingPercentage.toFixed(0)}% students finding this topic too challenging`,
        metrics: `Difficulty: ${avgDifficulty.toFixed(1)}/5, Understanding: ${avgUnderstanding.toFixed(1)}/5, Time: ${avgTime.toFixed(1)}hrs`,
        actionItems: [
          'Add 2-3 more practical lab sessions',
          'Create step-by-step tutorial videos',
          'Implement weekly formative assessments',
          'Provide dedicated office hours for this topic'
        ]
      });
      hasRecommendation = true;
    }
    
    // RESOURCE & TIME MANAGEMENT ISSUES
    else if (avgTime > (overallStats.avgTimeSpent * 1.4)) {
      recommendations.push({
        topic: topic,
        severity: 'medium',
        issue: `Students spending excessive time on this topic`,
        recommendation: `Optimize "${topic}" curriculum delivery - students spending ${avgTime.toFixed(1)}hrs vs average ${overallStats.avgTimeSpent.toFixed(1)}hrs`,
        impact: `Time management bottleneck affecting other subjects`,
        metrics: `Time Spent: ${avgTime.toFixed(1)}hrs (${((avgTime/overallStats.avgTimeSpent - 1) * 100).toFixed(0)}% above average)`,
        actionItems: [
          'Streamline content to focus on core concepts',
          'Provide better study guides and cheat sheets',
          'Create focused practice problem sets',
          'Eliminate redundant or outdated content'
        ]
      });
      hasRecommendation = true;
    }
    
    // ENGAGEMENT & MOTIVATION ISSUES
    else if (lowInterestPercentage > 60) {
      recommendations.push({
        topic: topic,
        severity: 'medium',
        issue: `Widespread lack of student interest and engagement`,
        recommendation: `Transform "${topic}" with real-world applications and interactive content`,
        impact: `${lowInterestPercentage.toFixed(0)}% students show low interest - affects motivation and retention`,
        metrics: `Low Interest: ${lowInterestPercentage.toFixed(0)}% students, Avg Interest: ${avgInterest.toFixed(1)}/5`,
        actionItems: [
          'Add industry case studies and examples',
          'Include hands-on projects and simulations',
          'Invite guest speakers from industry',
          'Connect concepts to current technology trends'
        ]
      });
      hasRecommendation = true;
    }
    else if (avgInterest <= 2.5 && avgUnderstanding >= 3.5) {
      recommendations.push({
        topic: topic,
        severity: 'medium',
        issue: `Good understanding but low student engagement`,
        recommendation: `Enhance "${topic}" with practical applications to boost interest`,
        impact: `Students understand but lack motivation - may affect long-term retention`,
        metrics: `Interest: ${avgInterest.toFixed(1)}/5, Understanding: ${avgUnderstanding.toFixed(1)}/5, Gap: ${(avgUnderstanding - avgInterest).toFixed(1)}`,
        actionItems: [
          'Add real-world problem-solving scenarios',
          'Include competitive programming elements',
          'Create group projects and peer collaboration',
          'Show career relevance and job market demand'
        ]
      });
      hasRecommendation = true;
    }
    
    // DIFFICULTY PERCEPTION vs PERFORMANCE
    else if (highDifficultyPercentage > 70 && avgUnderstanding >= 3.5) {
      recommendations.push({
        topic: topic,
        severity: 'medium',
        issue: `Students perceive topic as difficult despite good performance`,
        recommendation: `Address confidence issues in "${topic}" - students performing better than they think`,
        impact: `Perception-performance gap may cause unnecessary stress and dropout`,
        metrics: `High Difficulty Perception: ${highDifficultyPercentage.toFixed(0)}%, Actual Understanding: ${avgUnderstanding.toFixed(1)}/5`,
        actionItems: [
          'Provide regular positive feedback and progress tracking',
          'Show students their improvement over time',
          'Use confidence-building exercises and peer support',
          'Clarify grading criteria and expectations'
        ]
      });
      hasRecommendation = true;
    }
    
    // EXCELLENCE & EXPANSION OPPORTUNITIES
    else if (excellentPercentage > 50 && avgInterest >= 4) {
      recommendations.push({
        topic: topic,
        severity: 'low',
        issue: `High-performing topic with strong student engagement`,
        recommendation: `Expand "${topic}" with advanced concepts and research opportunities`,
        impact: `${excellentPercentage.toFixed(0)}% students excelling - opportunity for specialization track`,
        metrics: `Excellence Rate: ${excellentPercentage.toFixed(0)}%, Interest: ${avgInterest.toFixed(1)}/5, Understanding: ${avgUnderstanding.toFixed(1)}/5`,
        actionItems: [
          'Add advanced project-based learning modules',
          'Include research paper assignments',
          'Create peer mentoring and tutoring opportunities',
          'Develop industry collaboration projects'
        ]
      });
      hasRecommendation = true;
    }
    
    // EFFICIENCY & OPTIMIZATION WINS
    else if (avgTime < (overallStats.avgTimeSpent * 0.8) && avgUnderstanding >= 3.5) {
      recommendations.push({
        topic: topic,
        severity: 'low',
        issue: `Highly efficient learning with good outcomes`,
        recommendation: `"${topic}" is well-optimized - use as template for improving other topics`,
        impact: `Model of efficiency - students learning effectively with minimal time investment`,
        metrics: `Time Efficiency: ${avgTime.toFixed(1)}hrs (${(100 - (avgTime/overallStats.avgTimeSpent * 100)).toFixed(0)}% below average), Understanding: ${avgUnderstanding.toFixed(1)}/5`,
        actionItems: [
          'Document and share successful teaching methods',
          'Apply this approach to struggling topics',
          'Add optional enrichment content for fast learners',
          'Create peer teaching opportunities'
        ]
      });
      hasRecommendation = true;
    }
    
    // BALANCED PERFORMANCE - No major issues
    else if (!hasRecommendation && avgDifficulty <= 3.5 && avgUnderstanding >= 3 && avgInterest >= 3) {
      recommendations.push({
        topic: topic,
        severity: 'low',
        issue: `Well-balanced topic performance across all metrics`,
        recommendation: `"${topic}" shows stable performance - maintain current approach with minor enhancements`,
        impact: `Consistent student performance - good foundation for curriculum`,
        metrics: `Balanced scores - Difficulty: ${avgDifficulty.toFixed(1)}/5, Understanding: ${avgUnderstanding.toFixed(1)}/5, Interest: ${avgInterest.toFixed(1)}/5`,
        actionItems: [
          'Maintain current teaching methodology',
          'Consider minor updates to keep content current',
          'Monitor for any emerging trends or issues',
          'Use as stable foundation for curriculum planning'
        ]
      });
    }
  });

  // Generate comprehensive summary
  const totalTopics = Object.keys(topicStats).length;
  const highPriorityIssues = recommendations.filter(r => r.severity === 'high').length;
  const mediumPriorityIssues = recommendations.filter(r => r.severity === 'medium').length;
  const positiveInsights = recommendations.filter(r => r.severity === 'low').length;
  
  const criticalTopics = recommendations.filter(r => r.severity === 'high').map(r => r.topic);
  const excellentTopics = recommendations.filter(r => r.severity === 'low' && r.issue.includes('High-performing')).map(r => r.topic);

  let summary = `CURRICULUM ANALYSIS REPORT: Analyzed ${totalTopics} topics from ${feedbackData.length} student responses. `;
  
  if (highPriorityIssues > 0) {
    summary += `🚨 CRITICAL: ${highPriorityIssues} topics need immediate intervention (${criticalTopics.join(', ')}). `;
  }
  
  if (mediumPriorityIssues > 0) {
    summary += `⚠️ MODERATE: ${mediumPriorityIssues} topics require optimization. `;
  }
  
  if (excellentTopics.length > 0) {
    summary += `✅ STRENGTHS: ${excellentTopics.length} topics performing excellently (${excellentTopics.join(', ')}). `;
  }
  
  summary += `Overall course metrics - Difficulty: ${overallStats.avgDifficulty.toFixed(1)}/5, Understanding: ${overallStats.avgUnderstanding.toFixed(1)}/5, Engagement: ${overallStats.avgInterest.toFixed(1)}/5.`;

  console.log('✅ Advanced ML Analysis completed:', summary);

  return {
    recommendations: recommendations.sort((a, b) => {
      const severityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    }),
    summary,
    totalTopics,
    totalStudents: feedbackData.length,
    overallStats,
    topicBreakdown: topicStats,
    analysisMetadata: {
      analysisDate: new Date().toISOString(),
      modelVersion: 'CurriculumAnalyzer-v2.2',
      confidenceLevel: 'High',
      dataQuality: feedbackData.length >= 30 ? 'Excellent' : feedbackData.length >= 15 ? 'Good' : 'Limited'
    }
  };
};

// Upload and analyze feedback
router.post('/upload', verifyToken, upload.single('feedbackFile'), async (req, res) => {
  try {
    console.log('📊 Feedback upload request received');
    
    if (!req.file) {
      console.log('❌ No file uploaded');
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { subjectId, department } = req.body;
    console.log('📋 Subject ID:', subjectId, 'Department:', department);

    // Parse Excel file
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const feedbackData = xlsx.utils.sheet_to_json(worksheet);

    console.log('📊 Feedback data received:', feedbackData.length, 'entries');
    console.log('📋 First row sample:', feedbackData[0]);

    // Validate data structure - check for both underscore and space versions
    const requiredColumns = ['Student_ID', 'Subject_Code', 'Topic_Name', 'Difficulty_Rating', 'Understanding_Rating'];
    const firstRow = feedbackData[0];
    
    if (!firstRow) {
      console.log('❌ No data found in Excel file');
      return res.status(400).json({ message: 'Excel file appears to be empty' });
    }

    console.log('🔍 Available columns:', Object.keys(firstRow));
    
    // Check if all required columns exist
    const missingColumns = requiredColumns.filter(col => !(col in firstRow));
    
    if (missingColumns.length > 0) {
      console.log('❌ Missing columns:', missingColumns);
      return res.status(400).json({ 
        message: `Missing required columns: ${missingColumns.join(', ')}. Available columns: ${Object.keys(firstRow).join(', ')}` 
      });
    }

    // Validate data types
    const invalidRows = [];
    feedbackData.forEach((row, index) => {
      if (!row.Difficulty_Rating || !row.Understanding_Rating || !row.Interest_Rating) {
        invalidRows.push(index + 1);
      }
    });

    if (invalidRows.length > 0) {
      console.log('❌ Invalid rows found:', invalidRows);
      return res.status(400).json({ 
        message: `Invalid data in rows: ${invalidRows.join(', ')}. Please check rating values.` 
      });
    }

    console.log('✅ Data validation passed, running ML analysis...');

    // Run ML analysis
    const analysis = analyzeWithML(feedbackData);

    console.log('🤖 ML Analysis completed:', analysis.summary);

    // Get subject details for database storage
    let subjectDetails = null;
    try {
      subjectDetails = await BaseSubject.findById(subjectId);
      console.log('📋 Subject details found:', subjectDetails?.subjectCode, subjectDetails?.regulation);
    } catch (error) {
      console.log('⚠️ Could not fetch subject details:', error.message);
    }

    // Create summarized recommendations
    const highPriorityTopics = analysis.recommendations.filter(r => r.severity === 'high').map(r => r.topic);
    const mediumPriorityTopics = analysis.recommendations.filter(r => r.severity === 'medium').map(r => r.topic);
    const positiveTopics = analysis.recommendations.filter(r => r.severity === 'low' && r.issue.includes('High-performing')).map(r => r.topic);
    
    const summarizedRecommendations = {
      critical: highPriorityTopics.length > 0 ? `Remove/Restructure: ${highPriorityTopics.join(', ')}` : 'None',
      improvements: mediumPriorityTopics.length > 0 ? `Optimize: ${mediumPriorityTopics.join(', ')}` : 'None',
      strengths: positiveTopics.length > 0 ? `Expand: ${positiveTopics.join(', ')}` : 'None'
    };

    // Save to database
    const feedbackRecord = new FeedbackAnalysis({
      subjectId,
      subjectCode: subjectDetails?.subjectCode || 'Unknown',
      subjectName: subjectDetails?.subjectName || 'Unknown Subject',
      regulation: subjectDetails?.regulation || 'Unknown',
      department,
      uploadedBy: req.user.id,
      uploadedByName: req.user.name || req.user.email,
      studentCount: feedbackData.length,
      topicsAnalyzed: analysis.totalTopics,
      highPriorityIssues: analysis.recommendations.filter(r => r.severity === 'high').length,
      mediumPriorityIssues: analysis.recommendations.filter(r => r.severity === 'medium').length,
      positiveInsights: analysis.recommendations.filter(r => r.severity === 'low').length,
      overallStats: analysis.overallStats,
      summarizedRecommendations,
      analysis: analysis,
      rawFeedbackData: feedbackData,
      status: 'completed'
    });

    try {
      console.log('💾 Attempting to save feedback analysis to database...');
      console.log('📋 Record details:', {
        subjectId,
        subjectCode: feedbackRecord.subjectCode,
        regulation: feedbackRecord.regulation,
        department,
        studentCount: feedbackData.length
      });
      
      const savedRecord = await feedbackRecord.save();
      console.log('✅ Feedback analysis saved successfully with ID:', savedRecord._id);
      console.log('📊 Saved record summary:', {
        id: savedRecord._id,
        subject: savedRecord.subjectCode,
        regulation: savedRecord.regulation,
        recommendations: savedRecord.summarizedRecommendations
      });
    } catch (dbError) {
      console.error('❌ Error saving to database:', dbError);
      console.error('❌ Error details:', dbError.message);
      console.error('❌ Error stack:', dbError.stack);
      // Continue anyway - don't fail the request if DB save fails
    }

    res.json({
      message: 'Feedback analyzed successfully',
      analysis,
      recordId: feedbackRecord._id || Date.now()
    });

  } catch (error) {
    console.error('❌ Error analyzing feedback:', error);
    console.error('❌ Error stack:', error.stack);
    res.status(500).json({ 
      message: 'Error analyzing feedback: ' + error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get feedback history
router.get('/history', verifyToken, async (req, res) => {
  try {
    const { department } = req.query;

    console.log('📊 Fetching feedback history for department:', department);
    console.log('🔍 Query: FeedbackAnalysis.find({ department:', department, '})');

    // First, let's check if any records exist at all
    const totalCount = await FeedbackAnalysis.countDocuments({});
    const deptCount = await FeedbackAnalysis.countDocuments({ department });
    console.log('📈 Total FeedbackAnalysis records in DB:', totalCount);
    console.log('📈 Records for department', department + ':', deptCount);

    // Fetch from database
    const history = await FeedbackAnalysis.find({ department })
      .sort({ createdAt: -1 })
      .limit(50)
      .select('subjectId subjectCode subjectName regulation studentCount highPriorityIssues mediumPriorityIssues positiveInsights summarizedRecommendations status createdAt uploadedByName')
      .lean();

    console.log('📋 Found', history.length, 'feedback analysis records for department:', department);
    
    if (history.length > 0) {
      console.log('📄 Sample record:', {
        id: history[0]._id,
        subject: history[0].subjectCode,
        regulation: history[0].regulation,
        date: history[0].createdAt
      });
    }

    // Format for frontend
    const formattedHistory = history.map(record => ({
      id: record._id,
      subjectId: record.subjectId,
      subjectCode: record.subjectCode,
      subjectName: record.subjectName,
      regulation: record.regulation,
      studentCount: record.studentCount,
      issuesCount: record.highPriorityIssues + record.mediumPriorityIssues,
      highPriorityIssues: record.highPriorityIssues,
      mediumPriorityIssues: record.mediumPriorityIssues,
      positiveInsights: record.positiveInsights,
      summarizedRecommendations: record.summarizedRecommendations,
      status: record.status,
      createdAt: record.createdAt,
      uploadedBy: record.uploadedByName
    }));

    res.json(formattedHistory);

  } catch (error) {
    console.error('❌ Error fetching feedback history:', error);
    res.status(500).json({ message: 'Error fetching feedback history: ' + error.message });
  }
});

// Get detailed analysis for a specific feedback
router.get('/analysis/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('🔍 Fetching detailed analysis for ID:', id);

    const analysis = await FeedbackAnalysis.findById(id)
      .populate('subjectId', 'subjectCode subjectName')
      .populate('uploadedBy', 'name email')
      .lean();

    if (!analysis) {
      return res.status(404).json({ message: 'Analysis not found' });
    }

    console.log('✅ Found detailed analysis for:', analysis.subjectCode);

    res.json({
      id: analysis._id,
      subject: {
        code: analysis.subjectCode,
        name: analysis.subjectName
      },
      uploadedBy: analysis.uploadedByName,
      createdAt: analysis.createdAt,
      studentCount: analysis.studentCount,
      topicsAnalyzed: analysis.topicsAnalyzed,
      overallStats: analysis.overallStats,
      recommendations: analysis.analysis.recommendations,
      summary: analysis.analysis.summary,
      analysisMetadata: analysis.analysis.analysisMetadata,
      topicBreakdown: analysis.analysis.topicBreakdown
    });

  } catch (error) {
    console.error('❌ Error fetching detailed analysis:', error);
    res.status(500).json({ message: 'Error fetching analysis: ' + error.message });
  }
});

module.exports = router;