// services/grupoTaxonomicoService.js
const GrupoTaxonomico = require('../models/grupoTaxonomico');

class GrupoTaxonomicoService {
  async createGrupoTax(data) {
    const grupoTax = new GrupoTaxonomico(data);
    await grupoTax.save();
    const creado = grupoTax.toObject();
    return creado;
  }

  async getGruposTax() {
    return await GrupoTaxonomico.find().sort({ nombre: 1 });
  }

  async getGrupoTax(id) {
    return await GrupoTaxonomico.findById(id);
  }

  async updateGrupoTax(id, data) {
    return await GrupoTaxonomico.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }

  async deleteGrupoTax(id) {
    return await GrupoTaxonomico.findByIdAndDelete(id);
  }
}

module.exports = new GrupoTaxonomicoService();
