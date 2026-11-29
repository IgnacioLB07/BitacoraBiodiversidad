// routes/rolRoutes.js
const express = require('express');
const router = express.Router();
const rolController = require('../controllers/rolController');

router.get('/roles', rolController.getRoles);       // listar
router.post('/roles', rolController.createRol);    // agregar
router.get('/roles/:id', rolController.getRol);    // ver uno
router.put('/roles/:id', rolController.updateRol); // actualizar
router.delete('/roles/:id', rolController.deleteRol); // eliminar

module.exports = router;
