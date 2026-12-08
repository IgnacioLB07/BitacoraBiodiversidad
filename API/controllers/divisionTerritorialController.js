// controllers/divisionTerritorialController.js
const divisionTerritorialService = require('../services/divisionTerritorialService');
const manejarError = require('./manejarError');

class DivisionTerritorialController {
  async getProvincias(req, res) {
    try {
      res.json(await divisionTerritorialService.getProvincias());
    } catch (err) {
      manejarError(res, err);
    }
  }

  async getProvincia(req, res) {
    try {
      const provincia = await divisionTerritorialService.getProvincia(req.params.id);
      if (!provincia) {
        return res.status(404).json({ error: 'Provincia no encontrada' });
      }
      res.json(provincia);
    } catch (err) {
      manejarError(res, err);
    }
  }
}

module.exports = new DivisionTerritorialController();
