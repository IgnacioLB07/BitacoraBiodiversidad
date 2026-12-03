// models/grupoTaxonomico.js
const mongoose = require('mongoose');

// Sin validaciones en Mongoose: las reglas están en el validator de la BD (BaseDatos/crear_bd.js)
const GrupoTaxonomicoSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  nombre: { type: String },
  descripcion: { type: String }
}, { collection: 'Grupos_taxonomicos', versionKey: false }); // Especificar el nombre de la colección

module.exports = mongoose.model('grupoTaxonomico', GrupoTaxonomicoSchema);
