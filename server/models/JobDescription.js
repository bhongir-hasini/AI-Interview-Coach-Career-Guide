import mongoose from 'mongoose';

const jobDescriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Job title/role is required'],
      trim: true,
    },
    company: {
      type: String,
      trim: true,
      default: '',
    },
    rawText: {
      type: String,
      required: [true, 'Job description content is required'],
    },
    sourceType: {
      type: String,
      enum: ['text', 'upload'],
      default: 'text',
    },
    originalFileName: {
      type: String,
    },
    keyRequirements: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const JobDescription = mongoose.model('JobDescription', jobDescriptionSchema);
export default JobDescription;
