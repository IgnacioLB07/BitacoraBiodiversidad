// src/services/itemService.js
const Item = require('../models/item');
 
class ItemService {
  async createItem(data) {
 
    const item = new Item(data);
    await item.save();
    return item;
  }
 
  async getItem(id) {
    return await Item.findById(id);
  }
 
  async updateItem(id, data) {
    return await Item.findByIdAndUpdate(id, data, { new: true });
  }
 
  async deleteItem(id) {
    return await Item.findByIdAndDelete(id);
  }
 
}
 
module.exports = new ItemService();