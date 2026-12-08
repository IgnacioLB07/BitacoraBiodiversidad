// routes/divisionTerritorialRoutes.js
const express = require('express');
const router = express.Router();
const divisionTerritorialController = require('../controllers/divisionTerritorialController');

router.get('/division-territorial', divisionTerritorialController.getProvincias);   // provincias con sus cantones
router.get('/division-territorial/:id', divisionTerritorialController.getProvincia); // una provincia (P1 ... P7)

module.exports = router;
