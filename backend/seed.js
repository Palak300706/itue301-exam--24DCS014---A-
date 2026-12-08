require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { User, Doctor } = require('./models');

async function seed() {
  const { MONGO_URI, DEMO_PASSWORD } = process.env;
  if (!MONGO_URI || !DEMO_PASSWORD || DEMO_PASSWORD.length < 8 || Buffer.byteLength(DEMO_PASSWORD) > 72) {
    throw new Error('Set MONGO_URI and a demo password (8 or more characters, up to 72 bytes).');
  }
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 });
  await Promise.all([User.init(), Doctor.init()]);

  const doctors = [
    { name: 'Dr. Mira Shah', specialization: 'General Medicine', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Neel Patel', specialization: 'Dermatology', consultationFee: 750, isAvailable: true },
    { name: 'Dr. Riya Mehta', specialization: 'Pediatrics', consultationFee: 650, isAvailable: false },
  ];
  for (const doctor of doctors) {
    await Doctor.updateOne({ name: doctor.name }, { $setOnInsert: doctor }, { upsert: true, runValidators: true });
  }
  const password = await bcrypt.hash(DEMO_PASSWORD, 10);
  const people = [
    { name: 'Demo Patient', email: 'patient@example.test', phone: '5550100001', role: 'patient' },
    { name: 'Demo Doctor', email: 'doctor@example.test', phone: '5550100002', role: 'doctor' },
  ];
  for (const person of people) {
    await User.updateOne({ email: person.email }, { $setOnInsert: { ...person, password } },
      { upsert: true, runValidators: true });
  }
  // Link the demo doctor User account to the first Doctor record (Dr. Mira Shah)
  const demoDocUser = await User.findOne({ email: 'doctor@example.test' });
  const demoDoctor = await Doctor.findOne({ name: 'Dr. Mira Shah' });
  if (demoDocUser && demoDoctor && !demoDoctor.userId) {
    await Doctor.updateOne({ _id: demoDoctor._id }, { $set: { userId: demoDocUser._id } });
  }
  console.log('Added three demo doctors and two demo logins if missing. Linked demo doctor account to Dr. Mira Shah.');
}

seed().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
