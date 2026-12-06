const validacionService = require('../services/validacionService');
const manejarError = require('./manejarError');

class ValidacionController {
  async createValidacion(req, res) {
    try {
      const validacion = await validacionService.createValidacion(req.body);
      res.status(201).json(validacion);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getValidaciones(req, res) {
    try {
      const validaciones = await validacionService.getValidaciones({
        avistamientoId: req.query.avistamientoId,
        expertoId: req.query.expertoId
      });
      res.json(validaciones);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getValidacion(req, res) {
    try {
      const validacion = await validacionService.getValidacion(req.params.id);
      if (!validacion) {
        return res.status(404).json({ error: 'Validación no encontrada' });
      }
      res.json(validacion);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateValidacion(req, res) {
    try {
      const validacion = await validacionService.updateValidacion(req.params.id, req.body);
      if (!validacion) {
        return res.status(404).json({ error: 'Validación no encontrada' });
      }
      res.json(validacion);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteValidacion(req, res) {
    try {
      const validacion = await validacionService.deleteValidacion(req.params.id);
      if (!validacion) {
        return res.status(404).json({ error: 'Validación no encontrada' });
      }
      res.json({ message: 'Validación eliminada' });
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new ValidacionController();
