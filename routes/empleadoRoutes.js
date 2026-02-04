const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const empleadoController = require('../controllers/empleadoController');

// Rutas limpias
router.get('/empleados', empleadoController.obtenerEmpleados);
router.get('/empleados/:id', empleadoController.obtenerEmpleadoPorId);

// Rutas protegidas o de escritura
router.post('/empleados', requireAdmin, empleadoController.crearEmpleado);
router.put('/empleados/:id', empleadoController.actualizarEmpleado);

module.exports = router;