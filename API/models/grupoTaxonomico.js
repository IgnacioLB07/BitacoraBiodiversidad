const mongoose = require('mongoose');

const GrupoTaxonomicoSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  nombre: { type: String },
  descripcion: { type: String }
}, { collection: 'Grupos_taxonomicos', versionKey: false });

module.exports = mongoose.model('grupoTaxonomico', GrupoTaxonomicoSchema);
