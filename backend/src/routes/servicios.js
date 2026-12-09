const express = require('express');
const router = express.Router();
const controller = require('../controllers/servicios');

router.get('/', controller.getAll);

module.exports = router;
