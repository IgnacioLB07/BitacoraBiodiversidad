// services/usuarioService.js
const Usuario = require('../models/usuario');

class UsuarioService {
  async createUsuario(data) {
    const usuario = new Usuario(data);
    await usuario.save();
    const creado = usuario.toObject();
    delete creado.contrasena; // no devolver la contraseña en la respuesta
    return creado;
  }

  async getUsuarios() {
    return await Usuario.find().sort({ nombre: 1 });
  }

  async getUsuario(id) {
    return await Usuario.findById(id);
  }

  async updateUsuario(id, data) {
    return await Usuario.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }

  async deleteUsuario(id) {
    return await Usuario.findByIdAndDelete(id);
  }

  async login(correo, contrasena) {
    const usuario = await Usuario.findOne({ correo }).select('+contrasena');
    if (!usuario || usuario.contrasena !== contrasena) {
      return null;
    }
    const limpio = usuario.toObject();
    delete limpio.contrasena;
    return limpio;
  }
}

module.exports = new UsuarioService();
