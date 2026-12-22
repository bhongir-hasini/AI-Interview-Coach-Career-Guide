import Interview from '../models/Interview.js';
import JobDescription from '../models/JobDescription.js';
import Resume from '../models/Resume.js';
import SkillGap from '../models/SkillGap.js';
import {
  generateFirstQuestion,
  evaluateAnswer,
  generateAdaptiveNextQuestion,
  generateFinalInterviewSummary,
} from '../services/geminiService.js';

/**
 * @route   POST /api/interview/start
 * @desc    Initialize a new adaptive mock interview session
 * @access  Private
 */
export const startInterview = async (req, res, next) => {
  try {
    let { jobDescriptionId, resumeId, jobRole, targetQuestionsCount } = req.body;
    const questionsCount = Math.min(10, Math.max(2, Number(targetQuestionsCount) || 5));

    // Resolve Job Description
    let jd;
    if (jobDescriptionId) {
      jd = await JobDescription.findOne({ _id: jobDescriptionId, userId: req.user._id });
    } else {
      jd = await JobDescription.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    }

    // Resolve Resume
    let resume;
    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, userId: req.user._id });
    } else {
      resume = await Resume.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    }

    // Resolve Skill Gap
    const skillGap = await SkillGap.findOne({ userId: req.user._id }).sort({ createdAt: -1 });

    const roleName = jobRole || jd?.title || 'Software Engineer';
    const missingSkills = skillGap?.missingSkills || [];

    // Generate Question #1 using Gemini
    const firstQData = await generateFirstQuestion({
      jobRole: roleName,
      jdText: jd?.rawText || '',
      resumeText: resume?.extractedText || '',
      missingSkills,
    });

    const newQuestion = {
      order: 1,
      questionText: firstQData.questionText || `Could you walk me through your core experience and why you are interested in this ${roleName} role?`,
      category: firstQData.category || 'Technical',
      targetSkill: firstQData.targetSkill || 'Fundamentals',
      difficulty: firstQData.difficulty || 'Intermediate',
      focusReason: firstQData.focusReason || 'Assessing foundational competency',
      answerText: '',
    };

    const interview = await Interview.create({
      userId: req.user._id,
      jobDescriptionId: jd?._id,
      resumeId: resume?._id,
      skillGapId: skillGap?._id,
      jobRole: roleName,
      targetQuestionsCount: questionsCount,
      status: 'in_progress',
      currentQuestionIndex: 0,
      questions: [newQuestion],
    });

    res.status(201).json({
      success: true,
      message: 'Interview session started',
      interviewId: interview._id,
      jobRole: interview.jobRole,
      targetQuestionsCount: interview.targetQuestionsCount,
      currentQuestionIndex: 0,
      question: newQuestion,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/interview/:id
 * @desc    Get an interview session by ID
 * @access  Private
 */
export const getInterviewById = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found or does not belong to you',
      });
    }

    res.status(200).json({
      success: true,
      interview,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/interview/:id/answer
 * @desc    Submit answer to current question, evaluate via Gemini, and generate adaptive next question
 * @access  Private
 */
export const submitAnswer = async (req, res, next) => {
  try {
    const { answerText } = req.body;
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found or does not belong to you',
      });
    }

    if (interview.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'This interview has already been completed',
      });
    }

    const currentIndex = interview.currentQuestionIndex;
    const currentQuestion = interview.questions[currentIndex];

    if (!currentQuestion) {
      return res.status(400).json({
        success: false,
        message: 'No active question found to answer',
      });
    }

    // 1. Evaluate current answer with Gemini
    const evaluation = await evaluateAnswer({
      jobRole: interview.jobRole,
      questionText: currentQuestion.questionText,
      category: currentQuestion.category,
      targetSkill: currentQuestion.targetSkill,
      answerText: answerText || 'No answer provided by candidate',
    });

    // 2. Update current question with candidate's answer and AI evaluation
    currentQuestion.answerText = answerText || '';
    currentQuestion.answeredAt = new Date();
    currentQuestion.evaluation = {
      score: Math.min(100, Math.max(0, evaluation.score ?? 50)),
      feedback: evaluation.feedback || 'Answer recorded.',
      strengths: evaluation.strengths || [],
      weaknesses: evaluation.weaknesses || [],
      improvement: evaluation.improvement || '',
      isWeakArea: Boolean(evaluation.isWeakArea || (evaluation.score && evaluation.score < 65)),
    };

    const isLastQuestion = currentIndex + 1 >= interview.targetQuestionsCount;

    if (isLastQuestion) {
      // INTERVIEW FINISHED -> Compute comprehensive debrief and final scores
      const answeredQuestions = interview.questions.filter(q => q.evaluation);
      const totalScore = answeredQuestions.reduce((acc, q) => acc + (q.evaluation?.score || 0), 0);
      const avgScore = Math.round(totalScore / (answeredQuestions.length || 1));

      interview.status = 'completed';
      interview.overallScore = avgScore;
      interview.averageScore = avgScore;

      try {
        const finalReport = await generateFinalInterviewSummary({
          jobRole: interview.jobRole,
          questions: interview.questions,
        });

        interview.strongAreas = finalReport.strongAreas || [];
        interview.weakAreas = finalReport.weakAreas || [];
        interview.skillBreakdown = finalReport.skillBreakdown || [];
        interview.finalSummary = finalReport.finalSummary || '';
        interview.recommendations = finalReport.recommendations || [];
      } catch (sumErr) {
        console.warn('[Interview Final Summary Fallback]:', sumErr.message);
        interview.finalSummary = `Completed ${interview.questions.length} questions for ${interview.jobRole} with an overall score of ${avgScore}/100.`;
      }

      await interview.save();

      return res.status(200).json({
        success: true,
        message: 'Interview completed successfully!',
        isCompleted: true,
        interview,
        currentEvaluation: currentQuestion.evaluation,
      });
    } else {
      // ADAPTIVE NEXT QUESTION -> Generate next question using past performance
      // Load context
      const jd = await JobDescription.findById(interview.jobDescriptionId);
      const resume = await Resume.findById(interview.resumeId);
      const skillGap = await SkillGap.findById(interview.skillGapId);

      let nextQData;
      try {
        nextQData = await generateAdaptiveNextQuestion({
          jobRole: interview.jobRole,
          jdText: jd?.rawText || '',
          resumeText: resume?.extractedText || '',
          missingSkills: skillGap?.missingSkills || [],
          currentQuestionIndex: currentIndex + 1,
          targetQuestionsCount: interview.targetQuestionsCount,
          previousQuestions: interview.questions,
        });
      } catch (genErr) {
        console.warn('[Adaptive Question Fallback]:', genErr.message);
        nextQData = {
          questionText: `Can you discuss a time when you had to troubleshoot a challenging issue or adapt to a new technical requirement in ${interview.jobRole}?`,
          category: 'Behavioral',
          targetSkill: 'Problem Solving',
          difficulty: 'Intermediate',
          focusReason: 'Assessing technical resilience and practical adaptability',
        };
      }

      const nextQuestion = {
        order: currentIndex + 2,
        questionText: nextQData.questionText,
        category: nextQData.category || 'Technical',
        targetSkill: nextQData.targetSkill || 'Engineering',
        difficulty: nextQData.difficulty || 'Intermediate',
        focusReason: nextQData.focusReason || 'Adaptive assessment',
        answerText: '',
      };

      interview.questions.push(nextQuestion);
      interview.currentQuestionIndex = currentIndex + 1;
      await interview.save();

      return res.status(200).json({
        success: true,
        message: 'Answer evaluated. Next question ready.',
        isCompleted: false,
        currentEvaluation: currentQuestion.evaluation,
        nextQuestion,
        currentQuestionIndex: interview.currentQuestionIndex,
        targetQuestionsCount: interview.targetQuestionsCount,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/interview/history
 * @desc    Get user's mock interview history
 * @access  Private
 */
export const getInterviewHistory = async (req, res, next) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('jobRole targetQuestionsCount status currentQuestionIndex overallScore averageScore createdAt');

    res.status(200).json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/interview/:id/result
 * @desc    Get detailed final results for a completed interview
 * @access  Private
 */
export const getInterviewResult = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate('jobDescriptionId', 'title company');

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview report not found or does not belong to you',
      });
    }

    res.status(200).json({
      success: true,
      interview,
    });
  } catch (error) {
    next(error);
  }
};
