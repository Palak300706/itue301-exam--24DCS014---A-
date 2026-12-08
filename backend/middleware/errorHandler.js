module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map(item => item.message);
    return res.status(400).json({ success: false, message: 'Check the values you entered.', messages });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'This ID is not valid.' });
  }
  if (error.code === 11000) {
    const message = error.keyPattern?.email ? 'This email is already registered.' : 'This value is already in use.';
    return res.status(409).json({ success: false, message });
  }
  if (error.status === 400 || error.status === 413) {
    return res.status(error.status).json({ success: false, message: 'Invalid request body.' });
  }
  console.error(error);
  res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
};
