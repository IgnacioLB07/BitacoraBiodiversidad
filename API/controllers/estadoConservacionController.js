// controllers/estadoConservacionController.js
const estadoConservacionService = require('../services/estadoConservacionService');
const manejarError = require('./manejarError');

class EstadoConservacionController {
  async createEstadoConservacion(req, res) {
    try {
      const estado = await estadoConservacionService.createEstadoConservacion(req.body);
      res.status(201).json(estado);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getEstadosConservacion(req, res) {
    try {
      const estados = await estadoConservacionService.getEstadosConservacion();
      res.json(estados);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getEstadoConservacion(req, res) {
    try {
      const estado = await estadoConservacionService.getEstadoConservacion(req.params.id);
      if (!estado) {
        return res.status(404).json({ error: 'Estado de conservación no encontrado' });
      }
      res.json(estado);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateEstadoConservacion(req, res) {
    try {
      const estado = await estadoConservacionService.updateEstadoConservacion(req.params.id, req.body);
      if (!estado) {
        return res.status(404).json({ error: 'Estado de conservación no encontrado' });
      }
      res.json(estado);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteEstadoConservacion(req, res) {
    try {
      const estado = await estadoConservacionService.deleteEstadoConservacion(req.params.id);
      if (!estado) {
        return res.status(404).json({ error: 'Estado de conservación no encontrado' });
      }
      res.json({ message: 'Estado de conservación eliminado' });
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new EstadoConservacionController();
