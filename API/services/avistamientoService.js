// services/avistamientoService.js
const Avistamiento = require('../models/avistamiento');

class AvistamientoService {
  async createAvistamiento(data) {
    const avistamiento = new Avistamiento(data);
    await avistamiento.save();
    return avistamiento;
  }

  async getAvistamientos() {
    return await Avistamiento.find().sort({ fecha: -1 }); // del más reciente al más antiguo
  }

  async getAvistamiento(id) {
    return await Avistamiento.findById(id);
  }

  async updateAvistamiento(id, data) {
    return await Avistamiento.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }

  async deleteAvistamiento(id) {
    return await Avistamiento.findByIdAndDelete(id);
  }
}

module.exports = new AvistamientoService();
