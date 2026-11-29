// services/rolService.js
const Rol = require('../models/rol');

class RolService {
  async createRol(data) {
    const rol = new Rol(data);
    await rol.save();
    return rol;
  }

  async getRoles() {
    return await Rol.find().sort({ nombre: 1 });
  }

  async getRol(id) {
    return await Rol.findById(id);
  }

  async updateRol(id, data) {
    return await Rol.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }

  async deleteRol(id) {
    return await Rol.findByIdAndDelete(id);
  }
}

module.exports = new RolService();
