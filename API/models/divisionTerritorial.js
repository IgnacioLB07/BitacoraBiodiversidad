// models/divisionTerritorial.js
const mongoose = require('mongoose');
const { Int32 } = mongoose.Schema.Types;

// Una provincia por documento, con sus cantones incrustados
const DivisionTerritorialSchema = new mongoose.Schema({
  _id: { type: String },          // P1 ... P7
  codigo: { type: Int32 },
  nombre: { type: String },
  cantones: [{ _id: false, codigo: String, nombre: String }]
}, { collection: 'Division_territorial', versionKey: false });

module.exports = mongoose.model('divisionTerritorial', DivisionTerritorialSchema);
