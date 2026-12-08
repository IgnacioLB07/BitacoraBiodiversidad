const mongoose = require('mongoose');

const FotoSchema = new mongoose.Schema({
  avistamientoId: { type: mongoose.Schema.Types.ObjectId },
  url: { type: String },
  formato: { type: String },
  pesoKb: { type: Number },
  fechaSubida: { type: Date, default: Date.now }
}, { collection: 'Fotos', versionKey: false });

module.exports = mongoose.model('foto', FotoSchema);
