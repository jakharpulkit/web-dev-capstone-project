import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email'] },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['owner', 'garage_manager', 'admin'], default: 'owner' },
  refreshTokenHash: { type: String, select: false }
}, { timestamps: true });
userSchema.index({ email: 1 }, { unique: true });
export default mongoose.model('User', userSchema);
