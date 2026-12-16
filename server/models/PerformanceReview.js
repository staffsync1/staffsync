import mongoose from 'mongoose';

const PerformanceReviewSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    period: {
      type: String,
      required: [true, 'Review period is required'],
      trim: true
    },
    ratings: {
      goals: { type: Number, min: 1, max: 5, default: 3 },
      communication: { type: Number, min: 1, max: 5, default: 3 },
      teamwork: { type: Number, min: 1, max: 5, default: 3 },
      punctuality: { type: Number, min: 1, max: 5, default: 3 },
      productivity: { type: Number, min: 1, max: 5, default: 3 }
    },
    overallScore: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    },
    strengths: {
      type: String,
      default: ''
    },
    improvements: {
      type: String,
      default: ''
    },
    comments: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['draft', 'shared', 'completed'],
      default: 'draft'
    }
  },
  {
    timestamps: true
  }
);

PerformanceReviewSchema.index({ employee: 1 });

export default mongoose.model('PerformanceReview', PerformanceReviewSchema);
