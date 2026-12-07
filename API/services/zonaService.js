const Zona = require('../models/zona');

class ZonaService {
  async createZona(data) {
    const zona = new Zona(data);
    await zona.save();
    return zona;
  }

  async getZonas() {
    return await Zona.find().sort({ nombre: 1 });
  }

  async getZona(id) {
    return await Zona.findById(id);
  }

  async updateZona(id, data) {
    return await Zona.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }

  async deleteZona(id) {
    return await Zona.findByIdAndDelete(id);
  }
}

module.exports = new ZonaService();
