const mongoose = require('mongoose');
const { timeSlots, visitTypes } = require('../rules');

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body ?? {};
  const day = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00.000Z`)
    : new Date(NaN);
  const today = new Date().toISOString().slice(0, 10);
  if (!mongoose.isObjectIdOrHexString(doctorId) || !Number.isFinite(day.valueOf())
      || day.toISOString().slice(0, 10) !== date || date < today
      || !timeSlots.includes(timeSlot) || !visitTypes.includes(visitType)) {
    return res.status(400).json({
      success: false, message: 'Choose a valid doctor, date (today or later), time slot and visit type.',
    });
  }
  req.booking = { doctorId, date: day, timeSlot, visitType };
  next();
};
