module.exports = (err, req, res, next) => {
  console.error(req.id, err.stack);
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed')
    return res.status(400).json({ error: { status: 400, message: 'Invalid JSON in request body' } });
  res.status(500).json({ error: { status: 500, message: 'Internal server error', requestId: req.id } });
};

