// controllers/grupoTaxonomicoController.js
const grupoTaxonomicoService = require('../services/grupoTaxonomicoService');
const manejarError = require('./manejarError');

class GrupoTaxonomicoController {
  async createGrupoTax(req, res) {
    try {
      const grupoTax = await grupoTaxonomicoService.createGrupoTax(req.body);
      res.status(201).json(grupoTax);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getGruposTax(req, res) {
    try {
      const grupoTax = await grupoTaxonomicoService.getGruposTax();
      res.json(grupoTax);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getGrupoTax(req, res) {
    try {
      const grupoTax = await grupoTaxonomicoService.getGrupoTax(req.params.id);
      if (!grupoTax) {
        return res.status(404).json({ error: 'Grupo Taxonomico no encontrado' });
      }
      res.json(grupoTax);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateGrupoTax(req, res) {
    try {
      const grupoTax = await grupoTaxonomicoService.updateGrupoTax(req.params.id, req.body);
      if (!grupoTax) {
        return res.status(404).json({ error: 'Grupo Taxonomico no encontrado' });
      }
      res.json(grupoTax);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteGrupoTax(req, res) {
    try {
      const grupoTax = await grupoTaxonomicoService.deleteGrupoTax(req.params.id);
      if (!grupoTax) {
        return res.status(404).json({ error: 'Grupo Taxonomico no encontrado' });
      }
      res.json({ message: 'Grupo Taxonomico eliminado' });
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new GrupoTaxonomicoController();
