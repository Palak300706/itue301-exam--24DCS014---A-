const router = require('express').Router();
const { randomUUID } = require('node:crypto');
const { Appointment, Doctor } = require('../models');
const { activeStatuses } = require('../rules');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

router.use(authGuard);

function slotTaken(res) {
  return res.status(409).json({ success: false, message: 'This slot is already taken. Choose another time.' });
}

router.post('/', authorize('patient'), validateAppointment, async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.booking;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor?.isAvailable) {
    return res.status(400).json({ success: false, message: 'This doctor is not available.' });
  }
  const clash = await Appointment.exists({ doctorId, date, timeSlot, status: { $in: activeStatuses } });
  if (clash) return slotTaken(res);

  const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
  const appointmentNo = `MS-${randomUUID()}`;
  let appointment;
  try {
    appointment = await Appointment.create({
      appointmentNo, doctorId, date, timeSlot, visitType, fee, patientId: req.user.id,
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.doctorId) return slotTaken(res);
    throw error;
  }
  appointmentEvents.emit('appointment-booked', {
    appointmentNo, doctorName: doctor.name, date: date.toISOString().slice(0, 10), timeSlot,
  });
  res.status(201).json({ success: true, appointment });
});

router.get('/my', authorize('patient'), async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id }).sort({ date: -1, createdAt: -1 })
    .populate('doctorId', 'name specialization');
  res.json({ success: true, appointments });
});

router.get('/doctor', authorize('doctor'), async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user.id });
  if (!doctor) {
    return res.status(404).json({ success: false, message: 'No doctor profile is linked to your account. Ask an admin to link your account.' });
  }
  const appointments = await Appointment.find({ doctorId: doctor._id }).sort({ date: 1, timeSlot: 1 })
    .populate('patientId', 'name phone email');
  res.json({ success: true, doctor, appointments });
});

router.patch('/:id/cancel', async (req, res) => {
  const existing = await Appointment.findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Booking not found.' });
  if (String(existing.patientId) !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Only the patient who booked this can cancel it.' });
  }
  const appointment = await Appointment.findOneAndUpdate(
    { _id: existing.id, status: 'booked' }, { status: 'cancelled' }, { new: true },
  ).populate('doctorId', 'name specialization');
  if (!appointment) return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
  res.json({ success: true, appointment });
});

router.patch('/:id/status', authorize('doctor'), async (req, res) => {
  const existing = await Appointment.findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'Booking not found.' });

  // Verify the appointment belongs to the requesting doctor's linked Doctor record
  const doctor = await Doctor.findOne({ userId: req.user.id });
  if (!doctor || String(existing.doctorId) !== String(doctor._id)) {
    return res.status(403).json({ success: false, message: 'This appointment belongs to another doctor.' });
  }

  const current = activeStatuses.indexOf(existing.status);
  const nextStatus = activeStatuses[current + 1];
  if (current < 0 || !nextStatus || req.body?.status !== nextStatus) {
    return res.status(400).json({ success: false, message: 'Choose the next status in order.' });
  }
  const appointment = await Appointment.findOneAndUpdate(
    { _id: existing.id, status: existing.status }, { status: nextStatus }, { new: true },
  );
  if (!appointment) return res.status(400).json({ success: false, message: 'The status has already changed.' });
  res.json({ success: true, appointment });
});

module.exports = router;
