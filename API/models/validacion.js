const mongoose = require('mongoose');

const ValidacionSchema = new mongoose.Schema({
  avistamientoId: { type: mongoose.Schema.Types.ObjectId },
  expertoId: { type: String },
  resultado: { type: String },
  especieSugeridaId: { type: String, default: null },
  comentario: { type: String },
  fecha: { type: Date, default: Date.now }
}, { collection: 'Validaciones', versionKey: false });

module.exports = mongoose.model('validacion', ValidacionSchema);
