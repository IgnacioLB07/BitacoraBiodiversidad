// services/divisionTerritorialService.js
const DivisionTerritorial = require('../models/divisionTerritorial');

// Catálogo oficial de solo lectura: provincias y cantones de Costa Rica
class DivisionTerritorialService {
  async getProvincias() {
    return await DivisionTerritorial.find().sort({ codigo: 1 });
  }

  async getProvincia(id) {
    return await DivisionTerritorial.findById(id);
  }
}

module.exports = new DivisionTerritorialService();
