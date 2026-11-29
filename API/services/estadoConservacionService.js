// services/estadoConservacionService.js
const EstadoConservacion = require('../models/estadoConservacion');

class EstadoConservacionService {
  async createEstadoConservacion(data) {
    const estado = new EstadoConservacion(data);
    await estado.save();
    return estado;
  }

  async getEstadosConservacion() {
    return await EstadoConservacion.find().sort({ orden: 1 });
  }

  async getEstadoConservacion(id) {
    return await EstadoConservacion.findById(id);
  }

  async updateEstadoConservacion(id, data) {
    return await EstadoConservacion.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }

  async deleteEstadoConservacion(id) {
    return await EstadoConservacion.findByIdAndDelete(id);
  }
}

module.exports = new EstadoConservacionService();
