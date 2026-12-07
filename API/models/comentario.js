
const mongoose = require('mongoose');

const ComentarioSchema = new mongoose.Schema({
  avistamientoId: { type: mongoose.Schema.Types.ObjectId },
  usuarioId: { type: String },
  texto: { type: String },
  fecha: { type: Date }
}, { collection: 'Comentarios', versionKey: false });

module.exports = mongoose.model('comentario', ComentarioSchema);
