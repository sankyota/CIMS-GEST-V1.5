const express = require('express');
const router = express.Router();
const areaController = require('../controllers/areaController');

// Rutas limpias
router.post('/areas', areaController.crearArea);
router.get('/areas', areaController.obtenerAreas);
router.get('/areas/:id', areaController.obtenerAreaPorId);
router.put('/areas/:id', areaController.actualizarArea);
router.delete('/areas/:id', areaController.eliminarArea);

module.exports = router;