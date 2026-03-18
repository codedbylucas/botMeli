const express = require('express');
const router = express.Router();
const templateController = require('../controllers/template.controller');

router.get('/', templateController.getAll);
router.post('/', templateController.create);
router.put('/:id', templateController.update);
router.delete('/:id', templateController.remove);

module.exports = router;
