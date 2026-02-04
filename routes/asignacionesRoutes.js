const express = require('express');
const router = express.Router();
// CORREGIDO: asignacionesController (plural)
const asignacionesController = require('../controllers/asignacionesController'); 

// Y asegúrate de usar la variable correcta abajo:
router.post('/asignaciones', asignacionesController.reasignarActivo);
router.post('/asignaciones/empleado-area', asignacionesController.asignarEmpleadoArea);
router.put('/asignaciones/actualizar-activo', asignacionesController.actualizarActivoEnAsignacion);

module.exports = router;