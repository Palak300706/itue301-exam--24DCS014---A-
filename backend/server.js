require('dotenv').config({ quiet: true });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('node:path');
const { existsSync } = require('node:fs');
const { User, Doctor, Appointment } = require('./models');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
require('./listeners/reminderListener');

const app = express();
app.use(requestLogger);
app.use(cors());
app.use(express.json({ limit: '16kb' }));
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/doctors', require('./routes/doctors'));
app.use('/api/v1/appointments', require('./routes/appointments'));

if (process.env.SERVE_FRONTEND === '1') {
  const dist = path.join(__dirname, '../frontend/dist');
  if (!existsSync(path.join(dist, 'index.html'))) throw new Error('Build the frontend first.');
  app.use(express.static(dist));
  app.get(['/', '/book', '/my-appointments', '/doctor'], (req, res) => {
    res.sendFile(path.join(dist, 'index.html'));
  });
}
app.use(notFound);
app.use(errorHandler);

async function start() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env first.');
  }
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
  await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
  const port = Number(process.env.PORT || 4000);
  const server = app.listen(port, '127.0.0.1', () => console.log(`MediSlot is ready at http://127.0.0.1:${port}`));
  server.on('error', error => {
    console.error(error.message);
    process.exit(1);
  });
}
start().catch(error => {
  console.error(error.message);
  process.exit(1);
});
