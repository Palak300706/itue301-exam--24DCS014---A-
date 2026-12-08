const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role };
}

router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body ?? {};
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ success: false, message: 'Use a password of at least 8 characters and at most 72 bytes.' });
  }
  const user = await User.create({ name, email, phone, password: await bcrypt.hash(password, 10), role: 'patient' });
  res.status(201).json({ success: true, user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = typeof email === 'string'
    ? await User.findOne({ email: email.trim().toLowerCase() }).select('+password')
    : null;
  if (!user || typeof password !== 'string' || Buffer.byteLength(password) > 72
      || !await bcrypt.compare(password, user.password)) {
    return res.status(401).json({ success: false, message: 'Email or password is wrong.' });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, user: publicUser(user), token });
});

module.exports = router;
