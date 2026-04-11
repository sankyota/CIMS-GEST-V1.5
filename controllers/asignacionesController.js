const db = require('../config/database');
const { registrarAccion } = require('../utils/auditoria'); // 👈 Importamos el logger

// 1. Reasignar activo (Cierra anterior y crea nueva)
exports.reasignarActivo = (req, res) => {
    const { activo_id, empleado_id, area_id } = req.body;

    if (!activo_id || !empleado_id || !area_id) {
        return res.status(400).json({ error: 'activo_id, empleado_id y area_id son requeridos' });
    }

    const fechaHoy = new Date().toISOString().split("T")[0];

    const query = `CALL ReasignarActivo(?, ?, ?, ?)`;

    db.query(query, [activo_id, empleado_id, area_id, fechaHoy], (err) => {
        if (err) {
            console.error("❌ Error al reasignar activo:", err);
            return res.status(500).json({ error: "Error al reasignar activo" });
        }

        // 👇 AQUÍ INYECTAMOS LA AUDITORÍA 👇
        registrarAccion(
            req.user?.id, 
            req.user?.username, 
            'REASIGNAR_ACTIVO', 
            `Se asignó/reasignó el activo ID: ${activo_id} al empleado ID: ${empleado_id} en el área ID: ${area_id}`
        );
        // 👆 FIN DE LA AUDITORÍA 👆

        res.status(201).json({ message: "✅ Activo asignado o reasignado correctamente" });
    });
};

// 2. Asignar empleado a un área (Sin activo, al registrar)
exports.asignarEmpleadoArea = (req, res) => {
    const { empleado_id, area_id } = req.body;

    if (!empleado_id || !area_id) {
        return res.status(400).json({ error: 'empleado_id y area_id son requeridos' });
    }

    const fechaHoy = new Date().toISOString().split("T")[0];
    const query = 'CALL AsignarEmpleadoArea(?, ?, ?)';

    db.query(query, [empleado_id, area_id, fechaHoy], (err) => {
        if (err) {
            console.error("❌ Error al asignar área:", err);
            return res.status(500).json({ error: 'Error al asignar el área al empleado' });
        }

        // 👇 AQUÍ INYECTAMOS LA AUDITORÍA 👇
        registrarAccion(
            req.user?.id, 
            req.user?.username, 
            'ASIGNAR_AREA', 
            `Se vinculó al empleado ID: ${empleado_id} con el área ID: ${area_id}`
        );
        // 👆 FIN DE LA AUDITORÍA 👆

        res.status(200).json({ message: "✅ Asignación procesada correctamente" });
    });
};

// 3. Actualizar activo_id en asignación existente
exports.actualizarActivoEnAsignacion = (req, res) => {
    const { empleado_id, activo_id } = req.body;

    if (!empleado_id || !activo_id) {
        return res.status(400).json({ error: 'empleado_id y activo_id son requeridos' });
    }

    const query = `CALL ActualizarActivoDeAsignacion(?, ?)`;

    db.query(query, [empleado_id, activo_id], (err, result) => {
        if (err) {
            console.error("❌ Error al actualizar activo_id:", err);
            return res.status(500).json({ error: 'Error al actualizar activo en la asignación' });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'No se encontró una asignación válida para actualizar' });
        }

        // 👇 AQUÍ INYECTAMOS LA AUDITORÍA 👇
        registrarAccion(
            req.user?.id, 
            req.user?.username, 
            'ACTUALIZAR_ASIGNACION', 
            `Se actualizó el equipo asignado al empleado ID: ${empleado_id}. Nuevo activo ID: ${activo_id}`
        );
        // 👆 FIN DE LA AUDITORÍA 👆

        res.status(200).json({ message: '✅ activo_id actualizado correctamente' });
    });
};