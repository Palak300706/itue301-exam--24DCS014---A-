const { Schema, model } = require('mongoose');
const { timeSlots, visitTypes, activeStatuses } = require('./rules');

const userSchema = new Schema({
  name: { type: String, trim: true, required: true },
  email: { type: String, trim: true, lowercase: true, required: true, unique: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { type: String, required: true, select: false },
  phone: { type: String, required: true, match: /^\d{10}$/ },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
}, { timestamps: true });

const doctorSchema = new Schema({
  name: { type: String, required: true },
  specialization: { type: String, required: true },
  consultationFee: { type: Number, required: true, min: 100, max: 5000 },
  isAvailable: { type: Boolean, default: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

const appointmentSchema = new Schema({
  appointmentNo: { type: String, required: true, unique: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, enum: timeSlots, required: true },
  visitType: { type: String, enum: visitTypes, default: 'in-person' },
  fee: { type: Number, min: 0, required: true },
  status: { type: String, enum: [...activeStatuses, 'cancelled'], default: 'booked' },
}, { timestamps: true });

// MongoDB enforces one booking per slot even when requests arrive together.
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 }, {
  unique: true,
  partialFilterExpression: { status: { $in: activeStatuses } },
});
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = {
  User: model('User', userSchema, 'User'),
  Doctor: model('Doctor', doctorSchema, 'Doctor'),
  Appointment: model('Appointment', appointmentSchema, 'Appointment'),
};
