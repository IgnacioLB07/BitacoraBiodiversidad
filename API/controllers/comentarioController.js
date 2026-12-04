
const comentarioService = require('../services/comentarioService');
const manejarError = require('./manejarError');

class ComentarioController {
  async createComentario(req, res) {
    try {
      const comentario = await comentarioService.createComentario(req.body);
      res.status(201).json(comentario);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getComentarios(req, res) {
    try {
      const comentarios = await comentarioService.getComentarios();
      res.json(comentarios);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getComentario(req, res) {
    try {
      const comentario = await comentarioService.getComentario(req.params.id);
      if (!comentario) return res.status(404).json({ error: 'Comentario no encontrado' });
      res.json(comentario);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateComentario(req, res) {
    try {
      const comentario = await comentarioService.updateComentario(req.params.id, req.body);
      if (!comentario) return res.status(404).json({ error: 'Comentario no encontrado' });
      res.json(comentario);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteComentario(req, res) {
    try {
      const comentario = await comentarioService.deleteComentario(req.params.id);
      if (!comentario) return res.status(404).json({ error: 'Comentario no encontrado' });
      res.json({ message: 'Comentario eliminado' });
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new ComentarioController();
