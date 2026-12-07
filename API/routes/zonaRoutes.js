const express = require('express');
const router = express.Router();
const zonaController = require('../controllers/zonaController');

router.get('/zonas', zonaController.getZonas);
router.post('/zonas', zonaController.createZona);
router.get('/zonas/:id', zonaController.getZona);
router.put('/zonas/:id', zonaController.updateZona);
router.delete('/zonas/:id', zonaController.deleteZona);

module.exports = router;
