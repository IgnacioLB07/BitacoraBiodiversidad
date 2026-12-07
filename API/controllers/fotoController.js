const fotoService = require('../services/fotoService');
const manejarError = require('./manejarError');

class FotoController {
  async createFoto(req, res) {
    try {
      const foto = await fotoService.createFoto(req.body);
      res.status(201).json(foto);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getFotos(req, res) {
    try {
      const fotos = await fotoService.getFotos({ avistamientoId: req.query.avistamientoId });
      res.json(fotos);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getFoto(req, res) {
    try {
      const foto = await fotoService.getFoto(req.params.id);
      if (!foto) {
        return res.status(404).json({ error: 'Foto no encontrada' });
      }
      res.json(foto);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateFoto(req, res) {
    try {
      const foto = await fotoService.updateFoto(req.params.id, req.body);
      if (!foto) {
        return res.status(404).json({ error: 'Foto no encontrada' });
      }
      res.json(foto);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteFoto(req, res) {
    try {
      const foto = await fotoService.deleteFoto(req.params.id);
      if (!foto) {
        return res.status(404).json({ error: 'Foto no encontrada' });
      }
      res.json({ message: 'Foto eliminada' });
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new FotoController();
