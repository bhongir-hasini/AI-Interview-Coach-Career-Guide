import JobDescription from '../models/JobDescription.js';
import { extractTextFromFile, removeTempFile } from '../services/documentParserService.js';

/**
 * @route   POST /api/jobs
 * @desc    Create a Job Description by typing/pasting text
 * @access  Private
 */
export const createJob = async (req, res, next) => {
  try {
    const { title, company, rawText } = req.body;

    if (!title || !rawText) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both job title and description text',
      });
    }

    if (rawText.trim().length < 30) {
      return res.status(400).json({
        success: false,
        message: 'Job description is too short. Please provide a detailed description.',
      });
    }

    // Extract quick bullet points/requirements if present
    const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
    const keyRequirements = lines
      .filter(l => l.startsWith('-') || l.startsWith('•') || l.startsWith('*'))
      .map(l => l.replace(/^[-•*]\s*/, ''))
      .slice(0, 10);

    const job = await JobDescription.create({
      userId: req.user._id,
      title: title.trim(),
      company: company ? company.trim() : '',
      rawText: rawText.trim(),
      sourceType: 'text',
      keyRequirements,
    });

    res.status(201).json({
      success: true,
      message: 'Job Description saved successfully',
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/jobs/upload
 * @desc    Create a Job Description by uploading a file (PDF, DOCX, TXT)
 * @access  Private
 */
export const uploadJob = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Please upload a Job Description file (PDF, DOCX, or TXT)',
    });
  }

  const filePath = req.file.path;
  const originalName = req.file.originalname;

  try {
    const extractedText = await extractTextFromFile(filePath, originalName);

    if (!extractedText || extractedText.trim().length < 30) {
      removeTempFile(filePath);
      return res.status(400).json({
        success: false,
        message: 'Could not extract sufficient text from the uploaded Job Description document.',
      });
    }

    const { title, company } = req.body;
    const inferredTitle = title || originalName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');

    const lines = extractedText.split('\n').map(l => l.trim()).filter(Boolean);
    const keyRequirements = lines
      .filter(l => l.startsWith('-') || l.startsWith('•') || l.startsWith('*'))
      .map(l => l.replace(/^[-•*]\s*/, ''))
      .slice(0, 10);

    const job = await JobDescription.create({
      userId: req.user._id,
      title: inferredTitle,
      company: company || '',
      rawText: extractedText,
      sourceType: 'upload',
      originalFileName: originalName,
      keyRequirements,
    });

    removeTempFile(filePath);

    res.status(201).json({
      success: true,
      message: 'Job Description uploaded and parsed successfully',
      job,
    });
  } catch (error) {
    removeTempFile(filePath);
    next(error);
  }
};

/**
 * @route   GET /api/jobs
 * @desc    Get all Job Descriptions for the authenticated user
 * @access  Private
 */
export const getJobs = async (req, res, next) => {
  try {
    const jobs = await JobDescription.find({ userId: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/jobs/:id
 * @desc    Get single Job Description by ID
 * @access  Private
 */
export const getJobById = async (req, res, next) => {
  try {
    const job = await JobDescription.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job Description not found or does not belong to you',
      });
    }

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/jobs/:id
 * @desc    Delete a Job Description
 * @access  Private
 */
export const deleteJob = async (req, res, next) => {
  try {
    const job = await JobDescription.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job Description not found or does not belong to you',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Job Description deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
