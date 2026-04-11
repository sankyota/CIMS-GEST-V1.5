const db = require('../config/database');
const { registrarAccion } = require('../utils/auditoria');
// 1. Obtener todos los empleados
exports.obtenerEmpleados = (req, res) => {
    db.query('CALL sp_obtener_empleados()', (err, results) => {
        if (err) {
            console.error('❌ Error:', err);
            return res.status(500).json({ error: 'Error al obtener empleados' });
        }
        res.status(200).json(results[0]);
    });
};

// 2. Obtener un empleado por ID
exports.obtenerEmpleadoPorId = (req, res) => {
    const { id } = req.params;
    db.query('CALL sp_obtener_empleado_por_id(?)', [id], (err, results) => {
        if (err) {
            console.error('❌ Error al obtener empleado:', err);
            return res.status(500).json({ error: 'Error al obtener empleado' });
        }
        if (results[0].length === 0) {
            return res.status(404).json({ error: 'Empleado no encontrado' });
        }
        res.status(200).json(results[0][0]);
    });
};

// 3. Crear un empleado
exports.crearEmpleado = (req, res) => {
    const { nombre, correo, fecha_ingreso, area_id, codigo } = req.body;
    
    if (!nombre || !area_id || !codigo) {
        return res.status(400).json({ error: 'El nombre, código y área_id son obligatorios' });
    }

    const query = `CALL CrearEmpleadoConArea(?, ?, ?, ?, ?)`;
    const values = [
        codigo.toUpperCase(),
        nombre.toUpperCase(),
        correo || null,
        fecha_ingreso || new Date().toISOString().split('T')[0],
        area_id
    ];

    db.query(query, values, (err, result) => {
        if (err) {
            console.error('❌ Error al registrar empleado:', err);
            return res.status(500).json({ error: 'Error al registrar el empleado' });
        }
        
        const empleado_id = result[0][0].empleado_id;

        // 👇 AQUÍ INYECTAMOS LA AUDITORÍA 👇
        registrarAccion(
            req.user?.id, 
            req.user?.username, 
            'CREAR_EMPLEADO', 
            `Se registró al empleado ${nombre.toUpperCase()} con el código: ${codigo.toUpperCase()}`
        );
        // 👆 FIN DE LA AUDITORÍA 👆

        res.status(201).json({
            message: '✅ Empleado y asignación registrados correctamente.',
            empleado_id
        });
    });
};

// 4. Actualizar empleado (Datos y Área)
exports.actualizarEmpleado = (req, res) => {
    const { id } = req.params;
    const { nombre, correo, fecha_ingreso, area_id } = req.body;

    // 1. Actualizar datos básicos en tabla 'empleado'
    const queryEmpleado = `
        UPDATE empleado 
        SET nombre = ?, correo = ?, fecha_ingreso = ? 
        WHERE id = ?
    `;

    db.query(queryEmpleado, [nombre, correo, fecha_ingreso, id], (err, result) => {
        if (err) {
            console.error("❌ Error al actualizar datos del empleado:", err);
            return res.status(500).json({ error: "Error al actualizar datos personales" });
        }

        // 2. Actualizar la relación en 'activo_empleado_area'
        const queryArea = `
            UPDATE activo_empleado_area 
            SET area_id = ? 
            WHERE empleado_id = ? AND fecha_retiro IS NULL
        `;

        db.query(queryArea, [area_id, id], (errArea, resultArea) => {
            if (errArea) {
                console.error("❌ Error al actualizar área del empleado:", errArea);
                // No fallamos la respuesta principal, pero logueamos el error
            }
            
            // 👇 AQUÍ INYECTAMOS LA AUDITORÍA 👇
            registrarAccion(
                req.user?.id, 
                req.user?.username, 
                'MODIFICAR_EMPLEADO', 
                `Se actualizaron los datos/área del empleado ID: ${id} (${nombre.toUpperCase()})`
            );
            // 👆 FIN DE LA AUDITORÍA 👆
            
            res.json({ message: "✅ Empleado y área actualizados correctamente" });
        });
    });
};