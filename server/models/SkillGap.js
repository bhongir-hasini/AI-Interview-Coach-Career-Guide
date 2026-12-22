import mongoose from 'mongoose';

const skillGapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
    },
    jobDescriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobDescription',
      required: true,
    },
    targetRole: {
      type: String,
      default: '',
    },
    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    presentSkills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    skillCategories: [
      {
        category: { type: String, required: true },
        present: { type: [String], default: [] },
        missing: { type: [String], default: [] },
      },
    ],
    criticalGaps: {
      type: [String],
      default: [],
    },
    summary: {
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

const SkillGap = mongoose.model('SkillGap', skillGapSchema);
export default SkillGap;
