import mongoose from 'mongoose';

const evaluationSchema = new mongoose.Schema(
  {
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    feedback: {
      type: String,
      default: '',
    },
    strengths: {
      type: [String],
      default: [],
    },
    weaknesses: {
      type: [String],
      default: [],
    },
    improvement: {
      type: String,
      default: '',
    },
    isWeakArea: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const questionItemSchema = new mongoose.Schema({
  order: {
    type: Number,
    required: true,
  },
  questionText: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    default: 'Technical',
  },
  targetSkill: {
    type: String,
    default: 'General',
  },
  difficulty: {
    type: String,
    enum: ['Entry', 'Intermediate', 'Advanced'],
    default: 'Intermediate',
  },
  focusReason: {
    type: String,
    default: '',
  },
  answerText: {
    type: String,
    default: '',
  },
  answeredAt: {
    type: Date,
  },
  evaluation: evaluationSchema,
});

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    jobDescriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobDescription',
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
    },
    skillGapId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SkillGap',
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
    },
    targetQuestionsCount: {
      type: Number,
      default: 5,
      min: 1,
      max: 15,
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'cancelled'],
      default: 'in_progress',
    },
    currentQuestionIndex: {
      type: Number,
      default: 0,
    },
    questions: [questionItemSchema],
    overallScore: {
      type: Number,
      default: 0,
    },
    averageScore: {
      type: Number,
      default: 0,
    },
    strongAreas: {
      type: [String],
      default: [],
    },
    weakAreas: {
      type: [String],
      default: [],
    },
    skillBreakdown: [
      {
        skill: String,
        score: Number,
        status: String,
      },
    ],
    finalSummary: {
      type: String,
      default: '',
    },
    recommendations: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;
