import path from 'path';
import Resume from '../models/Resume.js';
import { extractTextFromFile, removeTempFile } from '../services/documentParserService.js';
import { extractSkillsFromResume } from '../services/geminiService.js';

/**
 * @route   POST /api/resume/upload
 * @desc    Upload and analyze resume (PDF, DOCX, TXT)
 * @access  Private
 */
export const uploadResume = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Please upload a resume file (PDF, DOCX, or TXT)',
    });
  }

  const filePath = req.file.path;
  const originalName = req.file.originalname;
  const ext = path.extname(originalName).toLowerCase().replace('.', '');
  const fileType = ['pdf', 'docx', 'txt'].includes(ext) ? ext : 'unknown';

  try {
    // 1. Extract raw text from file
    const extractedText = await extractTextFromFile(filePath, originalName);

    if (!extractedText || extractedText.trim().length < 50) {
      removeTempFile(filePath);
      return res.status(400).json({
        success: false,
        message: 'Could not extract sufficient text from the uploaded document. Please check the file and try again.',
      });
    }

    // 2. Analyze skills & summary via Gemini AI (with fallback)
    let skillsDetected = [];
    let summary = '';

    try {
      const aiResult = await extractSkillsFromResume(extractedText);
      if (aiResult && Array.isArray(aiResult.skills)) {
        skillsDetected = aiResult.skills;
      }
      if (aiResult && aiResult.summary) {
        summary = aiResult.summary;
      }
    } catch (aiErr) {
      console.warn('[Resume AI Skill Extraction Fallback]:', aiErr.message);
      // Basic keyword detection fallback if AI service key is unconfigured or rate limited
      const commonKeywords = [
        'JavaScript', 'TypeScript', 'Python', 'Java', 'React', 'Node.js',
        'Express', 'MongoDB', 'SQL', 'PostgreSQL', 'HTML', 'CSS', 'Tailwind',
        'Docker', 'AWS', 'Git', 'REST API', 'GraphQL', 'Redux', 'Linux'
      ];
      skillsDetected = commonKeywords.filter(kw =>
        new RegExp(`\\b${kw}\\b`, 'i').test(extractedText)
      );
      summary = 'Extracted resume profile with detected technical competencies.';
    }

    // 3. Save to MongoDB strictly scoped to req.user._id
    const resume = await Resume.create({
      userId: req.user._id,
      originalName,
      fileName: req.file.filename,
      fileType,
      fileSize: req.file.size,
      extractedText,
      skillsDetected,
      summary,
    });

    // 4. Clean up local temp file
    removeTempFile(filePath);

    res.status(201).json({
      success: true,
      message: 'Resume uploaded and analyzed successfully',
      resume: {
        id: resume._id,
        originalName: resume.originalName,
        fileType: resume.fileType,
        fileSize: resume.fileSize,
        skillsDetected: resume.skillsDetected,
        summary: resume.summary,
        createdAt: resume.createdAt,
      },
    });
  } catch (error) {
    removeTempFile(filePath);
    next(error);
  }
};

/**
 * @route   GET /api/resume
 * @desc    Get all resumes for the authenticated user
 * @access  Private
 */
export const getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: resumes.length,
      resumes,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/resume/:id
 * @desc    Get single resume by ID for authenticated user
 * @access  Private
 */
export const getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found or does not belong to you',
      });
    }

    res.status(200).json({
      success: true,
      resume,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/resume/:id
 * @desc    Delete a resume
 * @access  Private
 */
export const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found or does not belong to you',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
