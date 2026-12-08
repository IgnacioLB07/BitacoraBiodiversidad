// routes/avistamientoRoutes.js
const express = require('express');
const router = express.Router();
const avistamientoController = require('../controllers/avistamientoController');

router.get('/avistamientos', avistamientoController.getAvistamientos);       // listar
// Consultas (van antes de /:id para que Express no las tome como un id)
router.get('/avistamientos/buscar', avistamientoController.buscarAvistamientos);                    // filtros
router.get('/avistamientos/reporte/provincias', avistamientoController.reportePorProvincia);        // agrupado por provincia
router.get('/avistamientos/reporte/provincias/:provincia', avistamientoController.reportePorCanton); // cantones de una provincia
router.post('/avistamientos', avistamientoController.createAvistamiento);    // agregar
router.get('/avistamientos/:id', avistamientoController.getAvistamiento);    // ver uno
router.put('/avistamientos/:id', avistamientoController.updateAvistamiento); // actualizar
router.delete('/avistamientos/:id', avistamientoController.deleteAvistamiento); // eliminar

module.exports = router;
