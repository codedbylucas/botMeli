const express = require('express');
const router = express.Router();
const whatsappRoutes = require('./whatsapp.routes');
const groupRoutes = require('./group.routes');
const templateRoutes = require('./template.routes');
const offerRoutes = require('./offer.routes');
const logRoutes = require('./log.routes');
const dashboardRoutes = require('./dashboard.routes');

router.use('/whatsapp', whatsappRoutes);
router.use('/groups', groupRoutes);
router.use('/templates', templateRoutes);
router.use('/offers', offerRoutes);
router.use('/logs', logRoutes);
router.use('/dashboard', dashboardRoutes);

module.exports = router;
