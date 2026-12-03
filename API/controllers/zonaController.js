// controllers/zonaController.js
const zonaService = require('../services/zonaService');
const manejarError = require('./manejarError');

class ZonaController {
  async createZona(req, res) {
    try {
      const zona = await zonaService.createZona(req.body);
      res.status(201).json(zona);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getZonas(req, res) {
    try {
      const zona = await zonaService.getZonas();
      res.json(zona);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getZona(req, res) {
    try {
      const zona = await zonaService.getZona(req.params.id);
      if (!zona) {
        return res.status(404).json({ error: 'Zona no encontrado' });
      }
      res.json(zona);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateZona(req, res) {
    try {
      const zona = await zonaService.updateZona(req.params.id, req.body);
      if (!zona) {
        return res.status(404).json({ error: 'Zona no encontrado' });
      }
      res.json(zona);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteZona(req, res) {
    try {
      const zona = await zonaService.deleteZona(req.params.id);
      if (!zona) {
        return res.status(404).json({ error: 'Zona no encontrado' });
      }
      res.json({ message: 'Zona eliminado' });
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new ZonaController();
