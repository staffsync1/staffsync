import mongoose from 'mongoose';

export const LEAVE_TYPES = ['casual', 'sick', 'annual', 'unpaid', 'maternity', 'paternity'];

const LeaveSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true
    },
    type: {
      type: String,
      enum: LEAVE_TYPES,
      required: [true, 'Leave type is required']
    },
    fromDate: {
      type: Date,
      required: [true, 'From date is required']
    },
    toDate: {
      type: Date,
      required: [true, 'To date is required']
    },
    days: {
      type: Number,
      required: true,
      min: 1
    },
    reason: {
      type: String,
      required: [true, 'Reason is required'],
      trim: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending'
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    reviewComment: {
      type: String,
      default: ''
    },
    appliedOn: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

LeaveSchema.index({ employee: 1, status: 1 });
LeaveSchema.index({ status: 1 });

export default mongoose.model('Leave', LeaveSchema);
