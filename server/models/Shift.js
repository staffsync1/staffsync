import mongoose from 'mongoose';

const ShiftSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Shift name is required'],
      unique: true,
      trim: true
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required']
    },
    endTime: {
      type: String,
      required: [true, 'End time is required']
    },
    workDays: {
      type: [String],
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    },
    description: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

const ShiftAssignmentSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true
    },
    shift: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shift',
      required: true
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      default: null
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);

export const Shift = mongoose.model('Shift', ShiftSchema);
export const ShiftAssignment = mongoose.model('ShiftAssignment', ShiftAssignmentSchema);
