// routes/estadoConservacionRoutes.js
const express = require('express');
const router = express.Router();
const estadoConservacionController = require('../controllers/estadoConservacionController');

router.get('/estados-conservacion', estadoConservacionController.getEstadosConservacion);       // listar
router.post('/estados-conservacion', estadoConservacionController.createEstadoConservacion);    // agregar
router.get('/estados-conservacion/:id', estadoConservacionController.getEstadoConservacion);    // ver uno
router.put('/estados-conservacion/:id', estadoConservacionController.updateEstadoConservacion); // actualizar
router.delete('/estados-conservacion/:id', estadoConservacionController.deleteEstadoConservacion); // eliminar

module.exports = router;
