const grupoTaxonomicoService = require('../services/grupoTaxonomicoService');
const manejarError = require('./manejarError');

class GrupoTaxonomicoController {
  async createGrupoTaxonomico(req, res) {
    try {
      const grupo = await grupoTaxonomicoService.createGrupoTaxonomico(req.body);
      res.status(201).json(grupo);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getGruposTaxonomicos(req, res) {
    try {
      const grupos = await grupoTaxonomicoService.getGruposTaxonomicos();
      res.json(grupos);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getGrupoTaxonomico(req, res) {
    try {
      const grupo = await grupoTaxonomicoService.getGrupoTaxonomico(req.params.id);
      if (!grupo) return res.status(404).json({ error: 'Grupo taxonómico no encontrado' });
      res.json(grupo);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateGrupoTaxonomico(req, res) {
    try {
      const grupo = await grupoTaxonomicoService.updateGrupoTaxonomico(req.params.id, req.body);
      if (!grupo) return res.status(404).json({ error: 'Grupo taxonómico no encontrado' });
      res.json(grupo);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteGrupoTaxonomico(req, res) {
    try {
      const grupo = await grupoTaxonomicoService.deleteGrupoTaxonomico(req.params.id);
      if (!grupo) return res.status(404).json({ error: 'Grupo taxonómico no encontrado' });
      res.json({ message: 'Grupo taxonómico eliminado' });
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new GrupoTaxonomicoController();
