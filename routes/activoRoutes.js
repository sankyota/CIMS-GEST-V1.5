const express = require('express');
const router = express.Router();
const activoController = require('../controllers/activoController');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

// Rutas limpias
router.post('/activos', activoController.crearActivo);
router.get('/activos', activoController.obtenerActivos);

router.get('/activos/numero-serie/:ItemCode', activoController.buscarPorItemCode);
router.get('/activos/:id', activoController.obtenerPorId);
router.get('/activos/:activo_id/empleado', activoController.obtenerEmpleadoAsignado);
router.get('/activos/por-empleado/:empleado_id', activoController.obtenerPorEmpleado);

router.put('/activos/:id', activoController.actualizarActivo);
router.put('/activos/:id/estado', activoController.actualizarEstado);

router.post('/activos/:id/asignar', activoController.asignarActivo);
router.post('/activos/importar', upload.single('archivo'), activoController.importarMasivo);
router.get('/activos/:id/historial', activoController.obtenerHistorial);
module.exports = router;