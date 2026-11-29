// src/models/item.js
const mongoose = require('mongoose');
const ItemSchema = new mongoose.Schema({

}, { collection: '....' }); // Especificar el nombre de la colección
 
 
module.exports = mongoose.model('item', ItemSchema);