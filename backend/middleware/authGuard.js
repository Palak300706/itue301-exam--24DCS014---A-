const jwt = require('jsonwebtoken');

module.exports = function authGuard(req, res, next) {
  const match = req.get('Authorization')?.match(/^Bearer (\S+)$/i);
  try {
    const { id, role } = jwt.verify(match?.[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.user = { id, role };
  } catch {
    return res.status(401).json({ success: false, message: 'Please log in again.' });
  }
  next();
};
