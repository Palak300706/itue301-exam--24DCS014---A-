module.exports = function notFound(req, res) {
  res.status(404).json({ success: false, message: 'This route does not exist.' });
};
