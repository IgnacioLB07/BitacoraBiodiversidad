// services/usuarioService.js
const bcrypt = require('bcryptjs');
const Usuario = require('../models/usuario');

const RONDAS = 10; // costo de bcrypt

class UsuarioService {
  // Si viene una contraseña, se guarda encriptada (nunca en texto plano)
  async encriptarContrasena(data) {
    if (data.contrasena) {
      data.contrasena = await bcrypt.hash(data.contrasena, RONDAS);
    } else {
      delete data.contrasena; // al editar, contraseña vacía = no se cambia
    }
    return data;
  }

  async createUsuario(data) {
    const usuario = new Usuario(await this.encriptarContrasena(data));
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
    return await Usuario.findByIdAndUpdate(id, await this.encriptarContrasena(data), { returnDocument: 'after' });
  }

  async deleteUsuario(id) {
    return await Usuario.findByIdAndDelete(id);
  }

  async login(correo, contrasena) {
    const usuario = await Usuario.findOne({ correo }).select('+contrasena');
    if (!usuario || !(await bcrypt.compare(contrasena, usuario.contrasena))) {
      return null;
    }
    const limpio = usuario.toObject();
    delete limpio.contrasena;
    return limpio;
  }
}

module.exports = new UsuarioService();
