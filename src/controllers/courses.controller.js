const model = require('../models/courses.model');
function missing(res) { return res.status(404).json({ error: { status: 404, message: 'Course not found' } }); }
exports.list = async (req, res) => {
  const data = await model.list(req.query.level);
  res.json({ count: data.length, data });
};
exports.get = async (req, res) => {
  const data = await model.find(req.params.id);
  if (!data) return missing(res);
  res.json({ data });
};
exports.create = async (req, res) => {
  const data = await model.create(req.body);
  res.status(201).set('Location', '/api/courses/' + data.id).json({ data });
};
exports.update = async (req, res) => {
  const data = await model.update(req.params.id, req.body, req.method === 'PATCH');
  if (!data) return missing(res);
  res.json({ data });
};
exports.remove = async (req, res) => {
  if (!await model.remove(req.params.id)) return missing(res);
  res.status(204).end();
};

