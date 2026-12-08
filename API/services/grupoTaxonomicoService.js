const GrupoTaxonomico = require('../models/grupoTaxonomico');

class GrupoTaxonomicoService {
  async createGrupoTaxonomico(data) {
    const grupo = new GrupoTaxonomico(data);
    await grupo.save();
    return grupo;
  }

  async getGruposTaxonomicos() {
    return await GrupoTaxonomico.find().sort({ nombre: 1 });
  }

  async getGrupoTaxonomico(id) {
    return await GrupoTaxonomico.findById(id);
  }

  async updateGrupoTaxonomico(id, data) {
    return await GrupoTaxonomico.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }

  async deleteGrupoTaxonomico(id) {
    return await GrupoTaxonomico.findByIdAndDelete(id);
  }
}

module.exports = new GrupoTaxonomicoService();
