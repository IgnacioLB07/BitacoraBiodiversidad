const mongoose = require('mongoose');

const ZonaSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  nombre: { type: String },
  tipo: { type: String },
  centro: {
    type: { type: String },
    coordinates: { type: [Number], default: undefined }
  },
  division: { provincia: String, canton: String }
}, { collection: 'Zonas', versionKey: false });

module.exports = mongoose.model('zona', ZonaSchema);
