const express = require('express');
const router = express.Router();
const offerController = require('../controllers/offer.controller');

router.get('/', offerController.getAll);
router.post('/', offerController.create);
router.post('/scrape', offerController.scrapeLink);
router.post('/:id/send', offerController.sendNow);
router.delete('/:id', offerController.remove);

module.exports = router;
