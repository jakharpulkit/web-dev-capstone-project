import mongoose from 'mongoose';
const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  durationMinutes: { type: Number, required: true, min: 15 },
  active: { type: Boolean, default: true }
}, { timestamps: true });
serviceSchema.index({ active: 1, name: 1 });
export default mongoose.model('Service', serviceSchema);
