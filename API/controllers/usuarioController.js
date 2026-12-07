// controllers/usuarioController.js
const usuarioService = require('../services/usuarioService');
const manejarError = require('./manejarError');

class UsuarioController {
  async createUsuario(req, res) {
    try {
      const usuario = await usuarioService.createUsuario(req.body);
      res.status(201).json(usuario);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getUsuarios(req, res) {
    try {
      const usuarios = await usuarioService.getUsuarios();
      res.json(usuarios);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getUsuario(req, res) {
    try {
      const usuario = await usuarioService.getUsuario(req.params.id);
      if (!usuario) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
      res.json(usuario);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateUsuario(req, res) {
    try {
      const usuario = await usuarioService.updateUsuario(req.params.id, req.body);
      if (!usuario) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
      res.json(usuario);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteUsuario(req, res) {
    try {
      const usuario = await usuarioService.deleteUsuario(req.params.id);
      if (!usuario) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
      res.json({ message: 'Usuario eliminado' });
    } catch (err) {
      manejarError(res, err);
    }
  }

  async login(req, res) {
    try {
      const { correo, contrasena } = req.body;
      if (!correo || !contrasena) {
        return res.status(400).json({ error: 'Correo y contraseña requeridos' });
      }
      const usuario = await usuarioService.login(correo, contrasena);
      if (!usuario) {
        return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
      }
      res.json(usuario);
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new UsuarioController();
