const express = require('express');
const router = express.Router();
const fotoController = require('../controllers/fotoController');

router.get('/fotos', fotoController.getFotos);
router.post('/fotos', fotoController.createFoto);
router.get('/fotos/:id', fotoController.getFoto);
router.put('/fotos/:id', fotoController.updateFoto);
router.delete('/fotos/:id', fotoController.deleteFoto);

module.exports = router;
