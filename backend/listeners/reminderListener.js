const { setTimeout: wait } = require('node:timers/promises');
const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} ${appointmentNo}`);
    await wait(2000);
    console.log(`[REMINDER] done ${new Date().toISOString()} ${appointmentNo} | ${doctorName} | ${date} ${timeSlot}`);
  } catch (error) {
    console.error('[REMINDER] failed', appointmentNo, error.message);
  }
});
