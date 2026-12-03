// routes/logroRoutes.js
const express = require('express');
const router = express.Router();
const logroController = require('../controllers/logroController');

router.get('/logros', logroController.getLogros);       // listar
router.post('/logros', logroController.createLogro);    // agregar
router.get('/logros/:id', logroController.getLogro);    // ver uno
router.put('/logros/:id', logroController.updateLogro); // actualizar
router.delete('/logros/:id', logroController.deleteLogro); // eliminar

module.exports = router;
