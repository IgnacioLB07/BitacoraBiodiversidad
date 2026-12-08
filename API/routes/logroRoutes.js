const express = require('express');
const router = express.Router();
const logroController = require('../controllers/logroController');

router.get('/logros', logroController.getLogros);
router.post('/logros', logroController.createLogro);
router.get('/logros/:id', logroController.getLogro);
router.put('/logros/:id', logroController.updateLogro);
router.delete('/logros/:id', logroController.deleteLogro);

module.exports = router;
