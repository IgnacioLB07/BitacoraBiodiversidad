// controllers/avistamientoController.js
const avistamientoService = require('../services/avistamientoService');
const manejarError = require('./manejarError');

class AvistamientoController {
  async createAvistamiento(req, res) {
    try {
      const avistamiento = await avistamientoService.createAvistamiento(req.body);
      res.status(201).json(avistamiento);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getAvistamientos(req, res) {
    try {
      const avistamientos = await avistamientoService.getAvistamientos();
      res.json(avistamientos);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getAvistamiento(req, res) {
    try {
      const avistamiento = await avistamientoService.getAvistamiento(req.params.id);
      if (!avistamiento) {
        return res.status(404).json({ error: 'Avistamiento no encontrado' });
      }
      res.json(avistamiento);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateAvistamiento(req, res) {
    try {
      const avistamiento = await avistamientoService.updateAvistamiento(req.params.id, req.body);
      if (!avistamiento) {
        return res.status(404).json({ error: 'Avistamiento no encontrado' });
      }
      res.json(avistamiento);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteAvistamiento(req, res) {
    try {
      const avistamiento = await avistamientoService.deleteAvistamiento(req.params.id);
      if (!avistamiento) {
        return res.status(404).json({ error: 'Avistamiento no encontrado' });
      }
      res.json({ message: 'Avistamiento eliminado' });
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new AvistamientoController();
