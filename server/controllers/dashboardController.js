import Interview from '../models/Interview.js';
import SkillGap from '../models/SkillGap.js';
import Resume from '../models/Resume.js';
import JobDescription from '../models/JobDescription.js';
import CareerRoadmap from '../models/CareerRoadmap.js';

/**
 * @route   GET /api/dashboard
 * @desc    Aggregate all real analytics for the authenticated user
 * @access  Private
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1. Fetch user's completed interviews
    const interviews = await Interview.find({ userId, status: 'completed' })
      .sort({ createdAt: 1 }); // chronological for charts

    // 2. Fetch user's latest skill gap
    const latestGap = await SkillGap.findOne({ userId })
      .sort({ createdAt: -1 })
      .populate('jobDescriptionId', 'title company');

    // 3. Fetch user's latest career roadmap
    const latestRoadmap = await CareerRoadmap.findOne({ userId }).sort({ createdAt: -1 });

    // 4. Fetch counts
    const totalResumes = await Resume.countDocuments({ userId });
    const totalJobs = await JobDescription.countDocuments({ userId });
    const totalInterviews = interviews.length;

    const hasData = totalInterviews > 0 || latestGap !== null || totalResumes > 0;

    if (!hasData) {
      return res.status(200).json({
        success: true,
        hasData: false,
        userName: req.user.name,
        message: 'Complete your first skill-gap analysis or mock interview to start building your career profile.',
        stats: {
          totalInterviews: 0,
          averageScore: 0,
          highestScore: 0,
          latestScore: 0,
          matchScore: 0,
          missingSkillsCount: 0,
        },
        scoreHistory: [],
        skillPerformance: [],
        recentInterviews: [],
        weakSkills: [],
        recommendations: [],
        roadmapSummary: null,
      });
    }

    // Calculate Interview Metrics
    const scores = interviews.map(i => i.overallScore || i.averageScore || 0);
    const averageScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const highestScore = scores.length > 0 ? Math.max(...scores) : 0;
    const latestScore = scores.length > 0 ? scores[scores.length - 1] : 0;

    // Score History for Recharts (Line/Area Chart)
    const scoreHistory = interviews.map((item, idx) => ({
      index: idx + 1,
      name: `Mock #${idx + 1}`,
      role: item.jobRole,
      date: new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: item.overallScore || 0,
    }));

    // Aggregate Weak Skills from recent interviews and latest skill gap
    const weakSkillsSet = new Set();
    interviews.slice(-3).forEach(i => {
      (i.weakAreas || []).forEach(w => weakSkillsSet.add(w));
    });
    if (latestGap && Array.isArray(latestGap.missingSkills)) {
      latestGap.missingSkills.slice(0, 5).forEach(s => weakSkillsSet.add(s));
    }
    const weakSkills = Array.from(weakSkillsSet).slice(0, 8);

    // Skill Performance radar/bar data from latest interview skillBreakdown or skill gap
    let skillPerformance = [];
    const latestInterview = interviews.length > 0 ? interviews[interviews.length - 1] : null;
    if (latestInterview && latestInterview.skillBreakdown && latestInterview.skillBreakdown.length > 0) {
      skillPerformance = latestInterview.skillBreakdown.map(s => ({
        skill: s.skill,
        score: s.score,
        status: s.status,
      }));
    } else if (latestGap) {
      skillPerformance = [
        ...latestGap.presentSkills.slice(0, 4).map(s => ({ skill: s, score: 90, status: 'Present' })),
        ...latestGap.missingSkills.slice(0, 4).map(s => ({ skill: s, score: 35, status: 'Missing' })),
      ];
    }

    // Recent 5 interviews (descending order)
    const recentInterviews = await Interview.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('jobRole overallScore status targetQuestionsCount createdAt questions');

    // Strategic recommendations from latest gap or interview
    const recommendations = latestInterview?.recommendations?.length
      ? latestInterview.recommendations
      : latestGap?.recommendations || [];

    res.status(200).json({
      success: true,
      hasData: true,
      userName: req.user.name,
      stats: {
        totalInterviews,
        averageScore,
        highestScore,
        latestScore,
        matchScore: latestGap?.matchScore || 0,
        missingSkillsCount: latestGap?.missingSkills?.length || 0,
        totalResumes,
        totalJobs,
      },
      targetRole: latestGap?.targetRole || latestInterview?.jobRole || 'Software Engineering',
      scoreHistory,
      skillPerformance,
      recentInterviews,
      weakSkills,
      recommendations,
      latestGap: latestGap ? {
        id: latestGap._id,
        matchScore: latestGap.matchScore,
        targetRole: latestGap.targetRole,
        presentSkills: latestGap.presentSkills,
        missingSkills: latestGap.missingSkills,
      } : null,
      roadmapSummary: latestRoadmap ? {
        id: latestRoadmap._id,
        targetRole: latestRoadmap.targetRole,
        weeksCount: latestRoadmap.weeks?.length || 4,
        readinessScore: latestRoadmap.currentReadinessScore || 0,
      } : null,
    });
  } catch (error) {
    next(error);
  }
};
