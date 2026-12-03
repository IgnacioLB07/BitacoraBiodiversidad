// controllers/logroController.js
const logroService = require('../services/logroService');
const manejarError = require('./manejarError');

class LogroController {
  async createLogro(req, res) {
    try {
      const logro = await logroService.createLogro(req.body);
      res.status(201).json(logro);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getLogros(req, res) {
    try {
      const logro = await logroService.getLogros();
      res.json(logro);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getLogro(req, res) {
    try {
      const logro = await logroService.getLogro(req.params.id);
      if (!logro) {
        return res.status(404).json({ error: 'Logro no encontrado' });
      }
      res.json(logro);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateLogro(req, res) {
    try {
      const logro = await logroService.updateLogro(req.params.id, req.body);
      if (!logro) {
        return res.status(404).json({ error: 'Logro no encontrado' });
      }
      res.json(logro);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteLogro(req, res) {
    try {
      const logro = await logroService.deleteLogro(req.params.id);
      if (!logro) {
        return res.status(404).json({ error: 'Logro no encontrado' });
      }
      res.json({ message: 'Logro eliminado' });
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new LogroController();
