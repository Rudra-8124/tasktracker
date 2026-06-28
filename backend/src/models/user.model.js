import mongoose from 'mongoose';
import { USER_ROLES } from '../constants/index.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't return password by default
    },
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.USER,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save password hashing hook (placeholder)
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  // Hashing logic will be implemented here (e.g. bcrypt)
  next();
});

// Instance method to compare password (placeholder)
userSchema.methods.comparePassword = async function (_enteredPassword) {
  // Comparison logic will be implemented here
  return true;
};

const User = mongoose.model('User', userSchema);

export default User;
