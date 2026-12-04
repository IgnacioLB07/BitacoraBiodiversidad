
 // services/especieService.js
const Especie = require('../models/especie');

class EspecieService {
  async createEspecie(data) {
    const especie = new Especie(data);
    await especie.save();
    return especie;
  }

  async getEspecies() {
    return await Especie.find().sort({ nombreComun: 1 });
  }

  async getEspecie(id) {
    return await Especie.findById(id);
  }

  async updateEspecie(id, data) {
    return await Especie.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }

  async deleteEspecie(id) {
    return await Especie.findByIdAndDelete(id);
  }
}

module.exports = new EspecieService();
