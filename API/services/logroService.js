// services/logroService.js
const Logro = require('../models/logro');

class LogroService {
  async createLogro(data) {
    const logro = new Logro(data);
    await logro.save();
    const creado = logro.toObject();
    return creado;
  }

  async getLogros() {
    return await Logro.find().sort({ nombre: 1 });
  }

  async getLogro(id) {
    return await Logro.findById(id);
  }

  async updateLogro(id, data) {
    return await Logro.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }

  async deleteLogro(id) {
    return await Logro.findByIdAndDelete(id);
  }
}

module.exports = new LogroService();
