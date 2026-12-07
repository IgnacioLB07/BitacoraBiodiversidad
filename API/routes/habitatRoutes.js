const express = require('express');
const router = express.Router();
const habitatController = require('../controllers/habitatController');

router.get('/habitats', habitatController.getHabitats);
router.post('/habitats', habitatController.createHabitat);
router.get('/habitats/:id', habitatController.getHabitat);
router.put('/habitats/:id', habitatController.updateHabitat);
router.delete('/habitats/:id', habitatController.deleteHabitat);

module.exports = router;
