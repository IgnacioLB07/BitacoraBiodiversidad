// controllers/rolController.js
const rolService = require('../services/rolService');
const manejarError = require('./manejarError');

class RolController {
  async createRol(req, res) {
    try {
      const rol = await rolService.createRol(req.body);
      res.status(201).json(rol);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getRoles(req, res) {
    try {
      const roles = await rolService.getRoles();
      res.json(roles);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getRol(req, res) {
    try {
      const rol = await rolService.getRol(req.params.id);
      if (!rol) {
        return res.status(404).json({ error: 'Rol no encontrado' });
      }
      res.json(rol);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateRol(req, res) {
    try {
      const rol = await rolService.updateRol(req.params.id, req.body);
      if (!rol) {
        return res.status(404).json({ error: 'Rol no encontrado' });
      }
      res.json(rol);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteRol(req, res) {
    try {
      const rol = await rolService.deleteRol(req.params.id);
      if (!rol) {
        return res.status(404).json({ error: 'Rol no encontrado' });
      }
      res.json({ message: 'Rol eliminado' });
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new RolController();
