// routes/usuarioRoutes.js
const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');

router.get('/usuarios', usuarioController.getUsuarios);       // listar
router.post('/usuarios', usuarioController.createUsuario);    // agregar
router.post('/usuarios/login', usuarioController.login);      // iniciar sesión
router.get('/usuarios/:id', usuarioController.getUsuario);    // ver uno
router.put('/usuarios/:id', usuarioController.updateUsuario); // actualizar
router.delete('/usuarios/:id', usuarioController.deleteUsuario); // eliminar

module.exports = router;
