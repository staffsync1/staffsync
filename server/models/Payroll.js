import mongoose from 'mongoose';

const PayrollSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12
    },
    year: {
      type: Number,
      required: true
    },
    baseSalary: {
      type: Number,
      required: true,
      min: 0
    },
    allowances: [
      {
        _id: false,
        type: { type: String, default: 'Allowance' },
        amount: { type: Number, default: 0 }
      }
    ],
    bonuses: [
      {
        _id: false,
        type: { type: String, default: 'Bonus' },
        amount: { type: Number, default: 0 }
      }
    ],
    deductions: [
      {
        _id: false,
        type: { type: String, default: 'Deduction' },
        amount: { type: Number, default: 0 }
      }
    ],
    grossPay: {
      type: Number,
      default: 0
    },
    totalDeductions: {
      type: Number,
      default: 0
    },
    netPay: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['draft', 'processed', 'paid'],
      default: 'draft'
    },
    paidOn: {
      type: Date,
      default: null
    },
    paymentMethod: {
      type: String,
      default: 'Bank Transfer'
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  {
    timestamps: true
  }
);

// One payroll record per employee per month
PayrollSchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });
PayrollSchema.index({ year: 1, month: 1 });

export default mongoose.model('Payroll', PayrollSchema);
