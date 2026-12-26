const router = require('express').Router();
const controller = require('../controllers/courses.controller');
const model = require('../models/courses.model');
const validate = require('../middleware/validate')(model.validate);
const methodNotAllowed = require('../middleware/methodNotAllowed');
router.route('/').get(controller.list).post(validate, controller.create).all(methodNotAllowed('GET, HEAD, POST'));
router.route('/:id').get(controller.get).put(validate, controller.update).patch(validate, controller.update).delete(controller.remove).all(methodNotAllowed('GET, HEAD, PUT, PATCH, DELETE'));
module.exports = router;

