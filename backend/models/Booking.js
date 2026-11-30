import mongoose from 'mongoose';
const bookingSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  slotAt: { type: Date, required: true },
  notes: { type: String, maxlength: 500, default: '' },
  status: { type: String, enum: ['received','in service','ready','delivered','cancelled'], default: 'received', index: true },
  priceAtBooking: { type: Number, required: true, min: 0 },
  statusHistory: [{ status: String, changedAt: { type: Date, default: Date.now }, changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } }]
}, { timestamps: true });
bookingSchema.index({ slotAt: 1, status: 1 });
export default mongoose.model('Booking', bookingSchema);
