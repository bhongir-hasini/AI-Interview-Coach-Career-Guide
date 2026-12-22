import SkillGap from '../models/SkillGap.js';
import Resume from '../models/Resume.js';
import JobDescription from '../models/JobDescription.js';
import { analyzeSkillGap as geminiAnalyzeSkillGap } from '../services/geminiService.js';

/**
 * @route   POST /api/gap/analyze
 * @desc    Run Gemini AI skill-gap analysis on Resume vs Job Description
 * @access  Private
 */
export const analyzeGap = async (req, res, next) => {
  try {
    let { resumeId, jobDescriptionId } = req.body;

    // 1. Resolve Resume
    let resume;
    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, userId: req.user._id });
    } else {
      // Pick latest uploaded resume for this user
      resume = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    }

    if (!resume) {
      return res.status(400).json({
        success: false,
        message: 'No resume found. Please upload your resume first.',
      });
    }

    // 2. Resolve Job Description
    let job;
    if (jobDescriptionId) {
      job = await JobDescription.findOne({ _id: jobDescriptionId, userId: req.user._id });
    } else {
      // Pick latest job description for this user
      job = await JobDescription.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    }

    if (!job) {
      return res.status(400).json({
        success: false,
        message: 'No Job Description found. Please provide or upload a Job Description first.',
      });
    }

    // 3. Call Gemini AI service
    const analysis = await geminiAnalyzeSkillGap(resume.extractedText, job.rawText);

    // 4. Save analysis to MongoDB linked to user
    const skillGap = await SkillGap.create({
      userId: req.user._id,
      resumeId: resume._id,
      jobDescriptionId: job._id,
      targetRole: job.title,
      matchScore: Math.min(100, Math.max(0, analysis.matchScore || 50)),
      presentSkills: analysis.presentSkills || [],
      missingSkills: analysis.missingSkills || [],
      skillCategories: analysis.skillCategories || [],
      criticalGaps: analysis.criticalGaps || [],
      summary: analysis.summary || '',
      recommendations: analysis.recommendations || [],
    });

    const populatedGap = await SkillGap.findById(skillGap._id)
      .populate('resumeId', 'originalName createdAt')
      .populate('jobDescriptionId', 'title company createdAt');

    res.status(201).json({
      success: true,
      message: 'Skill-gap analysis completed successfully',
      skillGap: populatedGap,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/gap/latest
 * @desc    Get the latest skill-gap analysis for the authenticated user
 * @access  Private
 */
export const getLatestGap = async (req, res, next) => {
  try {
    const skillGap = await SkillGap.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('resumeId', 'originalName createdAt')
      .populate('jobDescriptionId', 'title company createdAt');

    if (!skillGap) {
      return res.status(200).json({
        success: true,
        skillGap: null,
      });
    }

    res.status(200).json({
      success: true,
      skillGap,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/gap/history
 * @desc    Get all skill-gap analyses for the authenticated user
 * @access  Private
 */
export const getGaps = async (req, res, next) => {
  try {
    const gaps = await SkillGap.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('resumeId', 'originalName')
      .populate('jobDescriptionId', 'title company');

    res.status(200).json({
      success: true,
      count: gaps.length,
      gaps,
    });
  } catch (error) {
    next(error);
  }
};
