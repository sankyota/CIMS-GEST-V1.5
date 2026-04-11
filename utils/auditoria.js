    const db = require('../config/database');

const registrarAccion = (usuario_id, usuario_nombre, accion, detalles) => {
    // Si no hay usuario (ej: acciones del sistema), ponemos un default
    const u_id = usuario_id || null;
    const u_nombre = usuario_nombre || 'SISTEMA';

    const query = 'INSERT INTO auditoria_acciones (usuario_id, usuario_nombre, accion, detalles) VALUES (?, ?, ?, ?)';
    
    db.query(query, [u_id, u_nombre, accion, detalles], (err) => {
        if (err) {
            console.error('❌ Error al registrar en auditoría:', err);
        }
    });
};

module.exports = { registrarAccion };