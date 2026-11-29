// routes/avistamientoRoutes.js
const express = require('express');
const router = express.Router();
const avistamientoController = require('../controllers/avistamientoController');

router.get('/avistamientos', avistamientoController.getAvistamientos);       // listar
router.post('/avistamientos', avistamientoController.createAvistamiento);    // agregar
router.get('/avistamientos/:id', avistamientoController.getAvistamiento);    // ver uno
router.put('/avistamientos/:id', avistamientoController.updateAvistamiento); // actualizar
router.delete('/avistamientos/:id', avistamientoController.deleteAvistamiento); // eliminar

module.exports = router;
