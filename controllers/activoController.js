const fs = require('fs');
const csv = require('csv-parser');
const db = require('../config/database');
const { registrarAccion } = require('../utils/auditoria');

// 1. Crear Activo (uno o varios)
exports.crearActivo = (req, res, next) => {
    let activos = req.body;

    if (!Array.isArray(activos)) {
        activos = [activos];
    }

    if (activos.length === 0) {
        return res.status(400).json({ error: 'Se requiere al menos un activo' });
    }

    const query = `CALL InsertarActivo(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    let errores = 0;
    let insertados = 0;

    activos.forEach((activo, index) => {
        const values = [
            activo.ItemCode,
            activo.ItemName ? activo.ItemName.toUpperCase() : "NO ESPECIFICADO",
            activo.marca && activo.marca.trim() ? activo.marca.toUpperCase() : "NO ESPECIFICADA",
            activo.modelo && activo.modelo.trim() ? activo.modelo.toUpperCase() : "NO ESPECIFICADO",
            activo.fecha_compra || new Date().toISOString().split('T')[0],
            activo.Price || 0.00,
            activo.Currency || "USD",
            activo.BarCode || null,
            activo.QuantityOnStock || 0,
            activo.ItemsGroupCode || null,
            activo.FechaBaja || null,
            activo.MotivoBaja || null
        ];

        db.query(query, values, (err, result) => {
            if (err) {
                console.error(`❌ Error al registrar activo ${index + 1}:`, err);
                errores++;
            } else {
                insertados++;
            }

            // Cuando termina de procesar todos
            if (index === activos.length - 1) {
                if (errores > 0) {
                    return res.status(500).json({ 
                        message: `Activos procesados: ${activos.length}. Insertados: ${insertados}. Errores: ${errores}` 
                    });
                } else {
                    if (insertados > 0) {
                        registrarAccion(
                            req.user?.id, 
                            req.user?.username, 
                            'CREAR_ACTIVO', 
                            `Se registró un lote de ${insertados} activo(s). SN Referencia: ${activo.ItemCode}`
                        );
                    }
                    return res.status(201).json({ 
                        message: `✅ Todos los activos (${insertados}) registrados exitosamente.` 
                    });
                }
            }
        });
    });
};

// 2. Buscar por Número de Serie (ItemCode)
exports.buscarPorItemCode = (req, res, next) => {
    const { ItemCode } = req.params;
    const query = 'CALL BuscarActivoPorItemCode(?)';

    db.query(query, [ItemCode], (err, results) => {
        if (err) {
            console.error('❌ Error al buscar el activo:', err);
            return res.status(500).json({ error: 'Error al buscar el activo' });
        }
        const activo = results[0];
        if (activo.length === 0) {
            return res.status(404).json({ error: 'Activo no encontrado' });
        }
        res.status(200).json(activo[0]);
    });
};

// 3. Obtener Todos los Activos (Con Joins para la tabla intermedia)
exports.obtenerActivos = (req, res, next) => {
    const query = `
        SELECT 
            a.*, 
            (SELECT COUNT(*) FROM mantenimiento WHERE activo_id = a.id) AS total_incidencias,
            aea.empleado_id AS empleado_id_asignado,
            emp.nombre AS nombre_empleado,
            ar.nombre AS area
        FROM activo a
        -- Hacemos JOIN con la tabla intermedia filtrando por los activos VIGENTES (sin fecha_retiro)
        LEFT JOIN activo_empleado_area aea ON aea.activo_id = a.id AND aea.fecha_retiro IS NULL
        LEFT JOIN empleado emp ON emp.id = aea.empleado_id
        LEFT JOIN area ar ON ar.id = aea.area_id
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.error('❌ Error al obtener activos:', err);
            return res.status(500).json({ error: 'Error al obtener activos' });
        }
        res.status(200).json(results);
    });
};

// 4. Obtener Activo por ID
exports.obtenerPorId = (req, res, next) => {
    const { id } = req.params;
    const query = 'CALL BuscarActivoPorID(?)';

    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('❌ Error al obtener el activo:', err);
            return res.status(500).json({ error: 'Error al obtener el activo' });
        }
        const activo = results[0];
        if (activo.length === 0) {
            return res.status(404).json({ error: 'Activo no encontrado' });
        }
        res.status(200).json(activo[0]);
    });
};

// 5. Obtener Empleado de un Activo
exports.obtenerEmpleadoAsignado = (req, res) => {
    const { activo_id } = req.params;
    const query = 'CALL ObtenerEmpleadoDeActivo(?)';

    db.query(query, [activo_id], (err, results) => {
        if (err) {
            console.error('❌ Error al obtener el empleado asignado:', err);
            return res.status(500).json({ error: 'Error al obtener el empleado asignado' });
        }

        if (results[0].length === 0) {
            return res.status(404).json({ error: 'No hay empleado asignado a este activo' });
        }

        res.status(200).json(results[0][0]);
    });
};

// 6. Actualizar Activo Completo
exports.actualizarActivo = (req, res, next) => {
    const { id } = req.params;
    const { ItemCode, ItemName, marca, modelo, fecha_compra, Price, Currency, BarCode, QuantityOnStock, ItemsGroupCode, FechaBaja, MotivoBaja } = req.body;

    const query = 'CALL ActualizarActivo(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';

    db.query(query, [
        id,
        ItemCode,
        ItemName ? ItemName.toUpperCase() : "NO ESPECIFICADO",
        marca && marca.trim() ? marca.toUpperCase() : "NO ESPECIFICADA",
        modelo && modelo.trim() ? modelo.toUpperCase() : "NO ESPECIFICADO",
        fecha_compra,
        Price,
        Currency,
        BarCode,
        QuantityOnStock,
        ItemsGroupCode,
        FechaBaja,
        MotivoBaja
    ], (err, result) => {
        if (err) {
            console.error('❌ Error al actualizar el activo:', err);
            return res.status(500).json({ error: 'Error al actualizar el activo' });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Activo no encontrado' });
        }


        registrarAccion(
            req.user?.id, 
            req.user?.username, 
            'EDICIÓN', 
            `Se corrigieron los datos del activo [${ItemCode} - ${ItemName}] por error de tipeo.`
        );

        res.status(200).json({ message: '✅ Activo actualizado y auditado exitosamente' });
    });
};
// 7. Actualizar Estado (Disponible/Pérdida)
exports.actualizarEstado = (req, res, next) => {
    const { id } = req.params;
    const { estado } = req.body;

    if (!['Disponible', 'Pérdida'].includes(estado)) {
        return res.status(400).json({ error: 'Estado inválido. Debe ser "Disponible" o "Pérdida".' });
    }

    const query = 'CALL ActualizarEstadoActivo(?, ?)';
    db.query(query, [id, estado], (err, result) => {
        if (err) {
            console.error('❌ Error al actualizar el estado del activo:', err);
            return res.status(500).json({ error: 'Error al actualizar el estado del activo' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Activo no encontrado' });
        }

        // 👇 MEJORA DE AUDITORÍA 👇
        db.query('SELECT ItemCode FROM activo WHERE id = ?', [id], (errAct, resAct) => {
            const itemCode = (!errAct && resAct.length > 0) ? resAct[0].ItemCode : `ID ${id}`;
            
            registrarAccion(
                req.user?.id, 
                req.user?.username, 
                'CAMBIO_ESTADO', 
                `Se cambió el estado del equipo [${itemCode}] a: [${estado.toUpperCase()}]`
            );
        });
        // 👆 FIN DE LA AUDITORÍA 👆

        res.status(200).json({ message: '✅ Estado del activo actualizado exitosamente' });
    });
};

// 8. Asignar Activo (Relacionar en tabla intermedia)
exports.asignarActivo = (req, res, next) => {
    const { id } = req.params;
    const { empleado_id, fecha_asignacion } = req.body;

    if (!empleado_id || !fecha_asignacion) {
        return res.status(400).json({ error: 'empleado_id y fecha_asignacion son requeridos' });
    }

    const query = `CALL AsignarActivo(?, ?, ?)`;
    db.query(query, [id, empleado_id, fecha_asignacion], (err) => {
        if (err) {
            console.error('❌ Error al asignar activo:', err);
            return res.status(500).json({ error: 'Error al asignar activo' });
        }

        // 👇 MEJORA DE AUDITORÍA: Traducir IDs a Nombres Reales 👇
        const queryInfo = `
            SELECT 
                (SELECT ItemCode FROM activo WHERE id = ?) AS codigo_activo,
                (SELECT nombre FROM empleado WHERE id = ?) AS nombre_empleado
        `;
        db.query(queryInfo, [id, empleado_id], (errInfo, results) => {
            let detalle = `Se asignó el equipo con ID ${id} al empleado ID: ${empleado_id}`; // Fallback por defecto
            
            // Si la consulta fue exitosa, armamos el mensaje bonito
            if (!errInfo && results.length > 0) {
                const info = results[0];
                const equipo = info.codigo_activo || `ID ${id}`;
                const empleado = info.nombre_empleado || `ID ${empleado_id}`;
                detalle = `Se asignó el equipo [${equipo}] al empleado: ${empleado}`;
            }

            registrarAccion(
                req.user?.id, 
                req.user?.username, 
                'ASIGNAR_ACTIVO', 
                detalle
            );
        });
        // 👆 FIN DE LA AUDITORÍA 👆

        res.status(201).json({ message: '✅ Activo asignado exitosamente' });
    });
};

// 9. Buscar Activo por Empleado
exports.obtenerPorEmpleado = (req, res, next) => {
    const { empleado_id } = req.params;
    const query = 'CALL ObtenerActivoPorEmpleado(?)';

    db.query(query, [empleado_id], (err, results) => {
        if (err) {
            console.error('❌ Error al buscar activo:', err);
            return res.status(500).json({ error: 'Error al buscar activo' });
        }
        const activoResults = results[0];
        if (activoResults.length === 0) {
            return res.json({ nombre_activo: "Desconocido" });
        }
        res.json(activoResults[0]);
    });
};

// 10. IMPORTACIÓN MASIVA (CORREGIDA PARA TABLA INTERMEDIA)
exports.importarMasivo = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Por favor sube un archivo CSV' });
    }

    const resultados = [];
    const errores = [];

    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (row) => resultados.push(row))
        .on('end', async () => {
            let procesados = 0;
            
            // Usamos un bucle for..of para procesar en orden y usar await
            for (const row of resultados) {
                const { Serie, Nombre, Marca, Modelo, Precio, Area } = row;

                if (!Serie || !Nombre) {
                    errores.push(`Fila sin Serie o Nombre: ${JSON.stringify(row)}`);
                    continue;
                }

                try {
                    // PASO 1: Obtener el ID del Área (Usando el SP corregido que devuelve SELECT id)
                    let areaId = null;
                    if (Area) {
                        const [areaRes] = await db.promise().query('CALL ObtenerOCrearArea(?)', [Area]);
                        // Asumimos que el SP devuelve [[{id: 1}]]
                        if(areaRes && areaRes[0] && areaRes[0][0]) {
                            areaId = areaRes[0][0].id;
                        }
                    }

                    // PASO 2: Insertar el Activo en la tabla `activo`
                    // Nota: InsertarActivo NO recibe area_id porque la tabla activo no lo tiene.
                    const queryInsert = `CALL InsertarActivo(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
                    const values = [
                        Serie, 
                        Nombre.toUpperCase(), 
                        Marca ? Marca.toUpperCase() : 'GENÉRICO',
                        Modelo ? Modelo.toUpperCase() : 'GENÉRICO',
                        new Date(), // Fecha compra hoy
                        Precio || 0,
                        'USD', // Moneda default
                        null, 0, null, null, null
                    ];

                    await db.promise().query(queryInsert, values);

                    // PASO 3: Obtener el ID del Activo recién creado
                    // Como InsertarActivo no nos devuelve el ID fácilmente, lo buscamos por el Serie (ItemCode) que es único
                    const [activoRes] = await db.promise().query('SELECT id FROM activo WHERE ItemCode = ? LIMIT 1', [Serie]);
                    
                    if (activoRes.length > 0 && areaId) {
                        const activoId = activoRes[0].id;

                        // PASO 4: VINCULAR EN TABLA INTERMEDIA (activo_empleado_area)
                        // Asignamos el activo al Área, pero sin empleado (empleado_id = NULL)
                        const queryRelacion = `
                            INSERT INTO activo_empleado_area (activo_id, area_id, empleado_id, fecha_asignacion) 
                            VALUES (?, ?, NULL, NOW())
                        `;
                        await db.promise().query(queryRelacion, [activoId, areaId]);
                    }

                    procesados++;

                } catch (error) {
                    console.error("Error importando fila:", error);
                    errores.push(`Error en serie ${Serie}: ${error.message}`);
                }
            }

            // Borrar archivo temporal
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            res.json({
                message: 'Proceso completado',
                total: resultados.length,
                procesados: procesados,
                errores: errores
            });
        });
};

// 11. Obtener Historial de un Activo
exports.obtenerHistorial = (req, res) => {
    const { id } = req.params;
    const query = 'CALL ObtenerHistorialActivo(?)';

    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error historial:', err);
            return res.status(500).json({ error: 'Error al obtener historial' });
        }
        res.json(results[0]);
    });
};