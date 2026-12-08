const express = require('express');
const router = express.Router();
const validacionController = require('../controllers/validacionController');

router.get('/validaciones', validacionController.getValidaciones);
router.post('/validaciones', validacionController.createValidacion);
router.get('/validaciones/:id', validacionController.getValidacion);
router.put('/validaciones/:id', validacionController.updateValidacion);
router.delete('/validaciones/:id', validacionController.deleteValidacion);

module.exports = router;
