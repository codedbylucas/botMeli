const express = require('express');
const router = express.Router();
const whatsappController = require('../controllers/whatsapp.controller');

router.get('/status', whatsappController.getStatus);
router.post('/logout', whatsappController.logout);
router.post('/reconnect', whatsappController.reconnect);

module.exports = router;
