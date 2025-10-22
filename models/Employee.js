const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const employeeSchema = new mongoose.Schema({
  employeeId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  personalInfo: {
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    dateOfBirth: {
      type: Date
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String,
      email: String
    }
  },
  employmentInfo: {
    position: {
      type: String,
      required: true
    },
    department: {
      type: String,
      required: true
    },
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee'
    },
    hireDate: {
      type: Date,
      required: true
    },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'intern'],
      default: 'full-time'
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'terminated', 'on-leave'],
      default: 'active'
    },
    workLocation: {
      type: String,
      enum: ['office', 'remote', 'hybrid'],
      default: 'office'
    }
  },
  compensation: {
    baseSalary: {
      type: Number,
      required: true
    },
    hourlyRate: Number,
    currency: {
      type: String,
      default: 'USD'
    },
    payFrequency: {
      type: String,
      enum: ['weekly', 'bi-weekly', 'monthly'],
      default: 'bi-weekly'
    },
    benefits: [{
      type: {
        type: String,
        enum: ['health', 'dental', 'vision', 'retirement', 'vacation', 'sick-leave']
      },
      amount: Number,
      isActive: {
        type: Boolean,
        default: true
      }
    }]
  },
  credentials: {
    password: {
      type: String,
      required: true,
      minlength: 6
    },
    role: {
      type: String,
      enum: ['admin', 'hr', 'manager', 'employee'],
      default: 'employee'
    },
    permissions: [{
      type: String,
      enum: ['read', 'write', 'delete', 'approve', 'manage-users']
    }],
    lastLogin: Date,
    isActive: {
      type: Boolean,
      default: true
    }
  },
  documents: [{
    name: String,
    type: String,
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee'
    }
  }],
  slackInfo: {
    userId: String,
    teamId: String,
    isConnected: {
      type: Boolean,
      default: false
    }
  },
  googleInfo: {
    userId: String,
    email: String,
    isConnected: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});

// Index for better query performance
employeeSchema.index({ employeeId: 1 });
employeeSchema.index({ 'personalInfo.email': 1 });
employeeSchema.index({ 'employmentInfo.department': 1 });
employeeSchema.index({ 'employmentInfo.status': 1 });

// Hash password before saving
employeeSchema.pre('save', async function(next) {
  if (!this.isModified('credentials.password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.credentials.password = await bcrypt.hash(this.credentials.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
employeeSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.credentials.password);
};

// Get full name
employeeSchema.virtual('fullName').get(function() {
  return `${this.personalInfo.firstName} ${this.personalInfo.lastName}`;
});

// Ensure virtual fields are serialized
employeeSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Employee', employeeSchema);
