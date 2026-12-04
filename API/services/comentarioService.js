
const Comentario = require('../models/comentario');

class ComentarioService {
  async createComentario(data) {
    const comentario = new Comentario(data);
    await comentario.save();
    return comentario;
  }

  async getComentarios() {
    return await Comentario.find().sort({ fecha: -1 });
  }

  async getComentario(id) {
    return await Comentario.findById(id);
  }

  async updateComentario(id, data) {
    return await Comentario.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }

  async deleteComentario(id) {
    return await Comentario.findByIdAndDelete(id);
  }
}

module.exports = new ComentarioService();
