const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');

// Rutas limpias
router.get('/usuarios', usuarioController.obtenerUsuarios);
router.get('/usuarios/noadmin', usuarioController.obtenerUsuariosNoAdmin);
router.get('/usuarios/:correo', usuarioController.obtenerUsuarioPorCorreo);

router.post('/usuarios', usuarioController.crearUsuario);
router.put('/usuarios/:correo', usuarioController.actualizarUsuario);
router.delete('/usuarios/:correo', usuarioController.eliminarUsuario);

module.exports = router;