const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  payPeriod: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    payDate: {
      type: Date,
      required: true
    }
  },
  earnings: {
    baseSalary: {
      type: Number,
      required: true
    },
    overtime: {
      hours: {
        type: Number,
        default: 0
      },
      rate: Number,
      amount: {
        type: Number,
        default: 0
      }
    },
    bonuses: [{
      type: {
        type: String,
        enum: ['performance', 'holiday', 'commission', 'other']
      },
      description: String,
      amount: Number
    }],
    allowances: [{
      type: {
        type: String,
        enum: ['transport', 'meal', 'housing', 'other']
      },
      description: String,
      amount: Number
    }],
    totalEarnings: {
      type: Number,
      required: true
    }
  },
  deductions: {
    taxes: {
      federal: {
        type: Number,
        default: 0
      },
      state: {
        type: Number,
        default: 0
      },
      local: {
        type: Number,
        default: 0
      },
      socialSecurity: {
        type: Number,
        default: 0
      },
      medicare: {
        type: Number,
        default: 0
      }
    },
    benefits: [{
      type: {
        type: String,
        enum: ['health', 'dental', 'vision', 'retirement', 'life-insurance']
      },
      description: String,
      amount: Number
    }],
    other: [{
      description: String,
      amount: Number
    }],
    totalDeductions: {
      type: Number,
      required: true
    }
  },
  netPay: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'paid', 'cancelled'],
    default: 'draft'
  },
  paymentMethod: {
    type: {
      type: String,
      enum: ['direct-deposit', 'check', 'cash'],
      default: 'direct-deposit'
    },
    bankAccount: {
      routingNumber: String,
      accountNumber: String,
      bankName: String
    }
  },
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  },
  processedAt: Date,
  notes: String,
  documents: [{
    name: String,
    type: String,
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Index for better query performance
payrollSchema.index({ employee: 1, 'payPeriod.startDate': 1 });
payrollSchema.index({ status: 1 });
payrollSchema.index({ 'payPeriod.payDate': 1 });

// Calculate total earnings before saving
payrollSchema.pre('save', function(next) {
  let totalEarnings = this.earnings.baseSalary + this.earnings.overtime.amount;
  
  // Add bonuses
  if (this.earnings.bonuses && this.earnings.bonuses.length > 0) {
    totalEarnings += this.earnings.bonuses.reduce((sum, bonus) => sum + bonus.amount, 0);
  }
  
  // Add allowances
  if (this.earnings.allowances && this.earnings.allowances.length > 0) {
    totalEarnings += this.earnings.allowances.reduce((sum, allowance) => sum + allowance.amount, 0);
  }
  
  this.earnings.totalEarnings = totalEarnings;
  
  // Calculate total deductions
  let totalDeductions = 0;
  
  // Add taxes
  if (this.deductions.taxes) {
    totalDeductions += this.deductions.taxes.federal + 
                      this.deductions.taxes.state + 
                      this.deductions.taxes.local + 
                      this.deductions.taxes.socialSecurity + 
                      this.deductions.taxes.medicare;
  }
  
  // Add benefits
  if (this.deductions.benefits && this.deductions.benefits.length > 0) {
    totalDeductions += this.deductions.benefits.reduce((sum, benefit) => sum + benefit.amount, 0);
  }
  
  // Add other deductions
  if (this.deductions.other && this.deductions.other.length > 0) {
    totalDeductions += this.deductions.other.reduce((sum, deduction) => sum + deduction.amount, 0);
  }
  
  this.deductions.totalDeductions = totalDeductions;
  
  // Calculate net pay
  this.netPay = this.earnings.totalEarnings - this.deductions.totalDeductions;
  
  next();
});

module.exports = mongoose.model('Payroll', payrollSchema);
