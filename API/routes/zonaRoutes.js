// routes/zonaRoutes.js
const express = require('express');
const router = express.Router();
const zonaController = require('../controllers/zonaController');

router.get('/zonas', zonaController.getZonas);       // listar
router.post('/zonas', zonaController.createZona);    // agregar
router.get('/zonas/:id', zonaController.getZona);    // ver uno
router.put('/zonas/:id', zonaController.updateZona); // actualizar
router.delete('/zonas/:id', zonaController.deleteZona); // eliminar

module.exports = router;
