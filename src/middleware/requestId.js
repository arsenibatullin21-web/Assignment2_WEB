const { randomUUID } = require('node:crypto');
module.exports = (req, res, next) => {
  req.id = randomUUID();
  res.set('X-Request-Id', req.id);
  next();
};

