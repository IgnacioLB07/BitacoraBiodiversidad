const Validacion = require('../models/validacion');
const Avistamiento = require('../models/avistamiento');

class ValidacionService {
  async sincronizarAvistamiento(validacion) {
    if (!validacion || !validacion.avistamientoId) return;
    const actualizacion = { estadoValidacion: validacion.resultado };
    if (validacion.resultado === 'corregido' && validacion.especieSugeridaId) {
      actualizacion.especieId = validacion.especieSugeridaId;
    }
    await Avistamiento.findByIdAndUpdate(validacion.avistamientoId, actualizacion);
  }

  async createValidacion(data) {
    const validacion = new Validacion(data);
    await validacion.save();
    await this.sincronizarAvistamiento(validacion);
    return validacion;
  }

  async getValidaciones(filtros = {}) {
    const query = {};
    if (filtros.avistamientoId) query.avistamientoId = filtros.avistamientoId;
    if (filtros.expertoId) query.expertoId = filtros.expertoId;
    return await Validacion.find(query).sort({ fecha: -1 });
  }

  async getValidacion(id) {
    return await Validacion.findById(id);
  }

  async updateValidacion(id, data) {
    const validacion = await Validacion.findByIdAndUpdate(id, data, { returnDocument: 'after' });
    if (validacion && (data.resultado || data.especieSugeridaId)) {
      await this.sincronizarAvistamiento(validacion);
    }
    return validacion;
  }

  async deleteValidacion(id) {
    return await Validacion.findByIdAndDelete(id);
  }
}

module.exports = new ValidacionService();
