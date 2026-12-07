const habitatService = require('../services/habitatService');
const manejarError = require('./manejarError');

class HabitatController {
  async createHabitat(req, res) {
    try {
      const habitat = await habitatService.createHabitat(req.body);
      res.status(201).json(habitat);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getHabitats(req, res) {
    try {
      const habitats = await habitatService.getHabitats();
      res.json(habitats);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getHabitat(req, res) {
    try {
      const habitat = await habitatService.getHabitat(req.params.id);
      if (!habitat) return res.status(404).json({ error: 'Hábitat no encontrado' });
      res.json(habitat);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async updateHabitat(req, res) {
    try {
      const habitat = await habitatService.updateHabitat(req.params.id, req.body);
      if (!habitat) return res.status(404).json({ error: 'Hábitat no encontrado' });
      res.json(habitat);
    } catch (err) {
      manejarError(res, err);
    }
  }

  async deleteHabitat(req, res) {
    try {
      const habitat = await habitatService.deleteHabitat(req.params.id);
      if (!habitat) return res.status(404).json({ error: 'Hábitat no encontrado' });
      res.json({ message: 'Hábitat eliminado' });
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new HabitatController();
