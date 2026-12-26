const express = require('express');
const app = express();
app.use(require('./middleware/requestId'));
app.use(require('./middleware/logger'));
app.use(express.json({ strict: false }));
app.route('/').get((req, res) => res.json({ data: {
  fullName: 'Arsen Ibatulliin', group: 'SE-2535', variant: 6, variantConfirmed: true, resource: 'courses',
  endpoints: ['GET /', 'GET /api/courses?level=beginner', 'GET /api/courses/:id', 'POST /api/courses', 'PUT /api/courses/:id', 'PATCH /api/courses/:id', 'DELETE /api/courses/:id']
} })).all(require('./middleware/methodNotAllowed')('GET, HEAD'));
app.use('/api/courses', require('./routes/courses.routes'));
app.use(require('./middleware/notFound'));
app.use(require('./middleware/errorHandler'));
module.exports = app;

