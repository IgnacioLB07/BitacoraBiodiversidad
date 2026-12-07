const mongoose = require('mongoose');

const HabitatSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  nombre: { type: String },
  descripcion: { type: String }
}, { collection: 'Habitats', versionKey: false });

module.exports = mongoose.model('habitat', HabitatSchema);
