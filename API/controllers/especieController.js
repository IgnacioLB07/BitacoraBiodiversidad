
const especieService = require('../services/especieService');
const manejarError = require('./manejarError');

class EspecieController {
  async createEspecie(req, res) {
    try {
      const especie = await especieService.createEspecie(req.body);
      res.status(201).json(especie);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getEspecies(req, res) {
    try {
      const especies = await especieService.getEspecies();
      res.json(especies);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getEspecie(req, res) {
    try {
      const especie = await especieService.getEspecie(req.params.id);
      if (!especie) return res.status(404).json({ error: 'Especie no encontrada' });
      res.json(especie);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateEspecie(req, res) {
    try {
      const especie = await especieService.updateEspecie(req.params.id, req.body);
      if (!especie) return res.status(404).json({ error: 'Especie no encontrada' });
      res.json(especie);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteEspecie(req, res) {
    try {
      const especie = await especieService.deleteEspecie(req.params.id);
      if (!especie) return res.status(404).json({ error: 'Especie no encontrada' });
      res.json({ message: 'Especie eliminada' });
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new EspecieController();
