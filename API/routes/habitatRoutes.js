// routes/habitatRoutes.js
const express = require('express');
const router = express.Router();
const habitatController = require('../controllers/habitatController');

router.get('/habitats', habitatController.getHabitats);       // listar
router.post('/habitats', habitatController.createHabitat);    // agregar
router.get('/habitats/:id', habitatController.getHabitat);    // ver uno
router.put('/habitats/:id', habitatController.updateHabitat); // actualizar
router.delete('/habitats/:id', habitatController.deleteHabitat); // eliminar

module.exports = router;
