// services/habitatService.js
const Habitat = require('../models/habitat');

class HabitatService {
  async createHabitat(data) {
    const habitat = new Habitat(data);
    await habitat.save();
    const creado = habitat.toObject();
    return creado;
  }

  async getHabitats() {
    return await Habitat.find().sort({ nombre: 1 });
  }

  async getHabitat(id) {
    return await Habitat.findById(id);
  }

  async updateHabitat(id, data) {
    return await Habitat.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }

  async deleteHabitat(id) {
    return await Habitat.findByIdAndDelete(id);
  }
}

module.exports = new HabitatService();
