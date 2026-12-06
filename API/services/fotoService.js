const Foto = require('../models/foto');

class FotoService {
  async createFoto(data) {
    const foto = new Foto(data);
    await foto.save();
    return foto;
  }

  async getFotos(filtros = {}) {
    const query = {};
    if (filtros.avistamientoId) {
      query.avistamientoId = filtros.avistamientoId;
    }
    return await Foto.find(query).sort({ fechaSubida: -1 });
  }

  async getFoto(id) {
    return await Foto.findById(id);
  }

  async updateFoto(id, data) {
    return await Foto.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }

  async deleteFoto(id) {
    return await Foto.findByIdAndDelete(id);
  }
}

module.exports = new FotoService();
