
const express = require('express');
const router = express.Router();
const comentarioController = require('../controllers/comentarioController');

router.get('/comentarios', comentarioController.getComentarios);
router.post('/comentarios', comentarioController.createComentario);
router.get('/comentarios/:id', comentarioController.getComentario);
router.put('/comentarios/:id', comentarioController.updateComentario);
router.delete('/comentarios/:id', comentarioController.deleteComentario);

module.exports = router;
