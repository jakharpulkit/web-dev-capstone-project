import mongoose from 'mongoose';
const vehicleSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  registrationNumber: { type: String, required: true, uppercase: true, trim: true },
  make: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  year: { type: Number, required: true, min: 1980, max: 2100 },
  fuelType: { type: String, enum: ['petrol','diesel','electric','hybrid','cng'], required: true }
}, { timestamps: true });
vehicleSchema.index({ owner: 1, registrationNumber: 1 }, { unique: true });
export default mongoose.model('Vehicle', vehicleSchema);
