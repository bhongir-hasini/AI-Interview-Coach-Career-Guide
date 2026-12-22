import mongoose from 'mongoose';

const weekPlanSchema = new mongoose.Schema(
  {
    weekNumber: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    focusArea: {
      type: String,
      required: true,
    },
    learningObjectives: {
      type: [String],
      default: [],
    },
    skillsToMaster: {
      type: [String],
      default: [],
    },
    practiceActivities: {
      type: [String],
      default: [],
    },
    projectMilestone: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      deliverable: { type: String, default: '' },
    },
    interviewPrepFocus: {
      type: String,
      default: '',
    },
    recommendedResources: [
      {
        name: String,
        type: { type: String, default: 'Documentation' },
        link: { type: String, default: '#' },
      },
    ],
  },
  { _id: false }
);

const careerRoadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetRole: {
      type: String,
      required: true,
    },
    jobDescriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobDescription',
    },
    skillGapId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SkillGap',
    },
    interviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
    },
    summary: {
      type: String,
      default: '',
    },
    currentReadinessScore: {
      type: Number,
      default: 0,
    },
    targetDurationWeeks: {
      type: Number,
      default: 4,
    },
    weeks: [weekPlanSchema],
  },
  {
    timestamps: true,
  }
);

const CareerRoadmap = mongoose.model('CareerRoadmap', careerRoadmapSchema);
export default CareerRoadmap;
