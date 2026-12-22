import CareerRoadmap from '../models/CareerRoadmap.js';
import Resume from '../models/Resume.js';
import JobDescription from '../models/JobDescription.js';
import SkillGap from '../models/SkillGap.js';
import Interview from '../models/Interview.js';
import { generateCareerRoadmap } from '../services/geminiService.js';

/**
 * @route   GET /api/roadmap/latest
 * @desc    Get latest personalized Career Roadmap for authenticated user
 * @access  Private
 */
export const getLatestRoadmap = async (req, res, next) => {
  try {
    const roadmap = await CareerRoadmap.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('jobDescriptionId', 'title company')
      .populate('skillGapId', 'matchScore targetRole');

    if (!roadmap) {
      // Check if user has sufficient data to generate one
      const hasGap = await SkillGap.exists({ userId: req.user._id });
      const hasInterview = await Interview.exists({ userId: req.user._id });

      return res.status(200).json({
        success: true,
        roadmap: null,
        canGenerate: Boolean(hasGap || hasInterview),
        message: 'No personalized roadmap available yet. Complete a skill-gap analysis or mock interview to generate your roadmap.',
      });
    }

    res.status(200).json({
      success: true,
      roadmap,
      canGenerate: true,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/roadmap/generate
 * @desc    Synthesize resume, JD, skill gaps, and interview performance into a tailored roadmap
 * @access  Private
 */
export const createRoadmap = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1. Gather all context for user
    const latestGap = await SkillGap.findOne({ userId }).sort({ createdAt: -1 });
    const latestInterview = await Interview.findOne({ userId, status: 'completed' }).sort({ createdAt: -1 });
    const resume = await Resume.findOne({ userId }).sort({ createdAt: -1 });
    const jd = await JobDescription.findOne({ userId }).sort({ createdAt: -1 });

    // Validate that sufficient user data exists
    if (!latestGap && !latestInterview) {
      return res.status(400).json({
        success: false,
        message: 'No personalized roadmap available yet. Complete a skill-gap analysis or mock interview to generate your roadmap.',
      });
    }

    const targetRole = req.body.targetRole || jd?.title || latestGap?.targetRole || latestInterview?.jobRole || 'Software Engineer';
    const missingSkills = latestGap?.missingSkills || [];
    const weakAreas = latestInterview?.weakAreas || [];
    const interviewScore = latestInterview?.overallScore;

    // 2. Call Gemini Career Roadmap generation
    const roadmapData = await generateCareerRoadmap({
      targetRole,
      jdText: jd?.rawText || '',
      resumeText: resume?.extractedText || '',
      missingSkills,
      weakInterviewAreas: weakAreas,
      interviewScore,
    });

    // 3. Save roadmap to MongoDB strictly isolated to user
    const newRoadmap = await CareerRoadmap.create({
      userId,
      targetRole,
      jobDescriptionId: jd?._id,
      skillGapId: latestGap?._id,
      interviewId: latestInterview?._id,
      summary: roadmapData.summary || `Personalized 4-Week Career Acceleration Roadmap for ${targetRole}`,
      currentReadinessScore: roadmapData.currentReadinessScore || latestGap?.matchScore || 60,
      targetDurationWeeks: roadmapData.weeks?.length || 4,
      weeks: roadmapData.weeks || [],
    });

    res.status(201).json({
      success: true,
      message: 'Personalized Career Roadmap generated successfully',
      roadmap: newRoadmap,
    });
  } catch (error) {
    next(error);
  }
};
