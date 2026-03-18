const express = require('express');
const router = express.Router();
const logController = require('../controllers/log.controller');

router.get('/system', logController.getSystemLogs);
router.get('/sends', logController.getSendLogs);

module.exports = router;
