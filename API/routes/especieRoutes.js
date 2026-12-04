
const express = require('express');
const router = express.Router();
const especieController = require('../controllers/especieController');

router.get('/especies', especieController.getEspecies);
router.post('/especies', especieController.createEspecie);
router.get('/especies/:id', especieController.getEspecie);
router.put('/especies/:id', especieController.updateEspecie);
router.delete('/especies/:id', especieController.deleteEspecie);

module.exports = router;
