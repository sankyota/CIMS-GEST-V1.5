const API_URL = "api/activos";
const API_URL_EMPLEADOS = "api/empleados";
const API_URL_ASIGNACIONES = "api/asignaciones";

const tbody = document.querySelector(".data-table tbody");
const searchInput = document.getElementById("search");
const searchButton = document.getElementById("search-button");
const estadoFilter = document.getElementById("filtro-estado");
const asignadoFilter = document.getElementById("filtro-asignado");
const areaFilter = document.getElementById("filtro-area");

// --- VARIABLES DE PAGINACIÓN ---
let currentPage = 1;
const itemsPerPage = 10;
let totalPages = 1;

// --- UTILIDAD: Obtener Token ---
const getAuthHeaders = () => {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
    };
};

// Obtener empleados
const getEmpleados = async () => {
    try {
        const response = await fetch(API_URL_EMPLEADOS, { 
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } 
        });
        if (!response.ok) throw new Error(`Error ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error("❌ Error al obtener empleados:", error);
        return [];
    }
};

// Actualizar estado
const actualizarEstado = async (activoId, estado) => {
    try {
        const response = await fetch(`${API_URL}/${activoId}/estado`, {
            method: "PUT",
            headers: getAuthHeaders(),
            body: JSON.stringify({ estado: estado }),
        });
        if (!response.ok) throw new Error(`Error: ${response.status}`);

        Swal.fire({
            icon: 'success',
            title: 'Estado actualizado',
            timer: 1500,
            showConfirmButton: false
        });

        loadActivos(searchInput ? searchInput.value.trim() : "");
    } catch (error) {
        console.error("❌ Error al actualizar estado:", error);
        Swal.fire("Error", "No se pudo actualizar el estado", "error");
    }
};

// Asignar nuevo activo
const asignarNuevoActivo = async (activoId, empleadoId) => {
    try {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const fechaAsignacion = `${year}-${month}-${day}`;

        const response = await fetch(`${API_URL}/${activoId}/asignar`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify({
                empleado_id: empleadoId,
                fecha_asignacion: fechaAsignacion
            })
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Error al asignar el activo");

        Swal.fire({
            icon: 'success',
            title: 'Asignado',
            timer: 2000
        });

        loadActivos(searchInput ? searchInput.value.trim() : "");
    } catch (error) {
        console.error("❌ Error al asignar activo:", error);
        Swal.fire("Error", error.message, "error");
    }
};

// Cargar activos
const loadActivos = async (filter = "") => {
    try {
        tbody.innerHTML = `<tr><td colspan="12" style="text-align: center;">⏳ Cargando datos...</td></tr>`;

        const response = await fetch(API_URL, { 
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } 
        });
        
        if (!response.ok) throw new Error(`Error ${response.status}`);

        const data = await response.json();
        const empleados = await getEmpleados();

        const empleadosMap = {};
        empleados.forEach(emp => {
            empleadosMap[emp.id] = { nombre: emp.nombre, area_id: emp.area_id };
        });

        const activosConEmpleados = data.map(item => ({
            ...item,
            nombre_empleado: item.empleado_id_asignado
                ? (empleadosMap[item.empleado_id_asignado]?.nombre || "Desconocido")
                : "No asignado",
            area: item.area || "Sin área"
        }));

        if (areaFilter && areaFilter.options.length <= 1) {
            const currentArea = areaFilter.value;
            const areasUnicas = [...new Set(activosConEmpleados.map(i => i.area).filter(Boolean))].sort();
            areaFilter.innerHTML = '<option value="">Todas las áreas</option>';
            areasUnicas.forEach(area => {
                const option = document.createElement("option");
                option.value = area;
                option.textContent = area;
                if (area === currentArea) option.selected = true;
                areaFilter.appendChild(option);
            });
        }

        const estadoSeleccionado = estadoFilter ? estadoFilter.value : "";
        const asignadoSeleccionado = asignadoFilter ? asignadoFilter.value : "";
        const areaSeleccionada = areaFilter ? areaFilter.value : "";

        const filteredData = activosConEmpleados.filter(item => {
            const searchTerm = filter.toLowerCase();
            const coincideBusqueda =
                (item.ItemCode && item.ItemCode.toLowerCase().includes(searchTerm)) ||
                (item.ItemName && item.ItemName.toLowerCase().includes(searchTerm)) ||
                (item.marca && item.marca.toLowerCase().includes(searchTerm)) ||
                (item.modelo && item.modelo.toLowerCase().includes(searchTerm)) ||
                (item.area && item.area.toLowerCase().includes(searchTerm));

            const coincideEstado = !estadoSeleccionado || item.estado === estadoSeleccionado;
            
            const coincideAsignado =
                !asignadoSeleccionado ||
                (asignadoSeleccionado === "asignado" && item.empleado_id_asignado && item.estado !== "Pérdida") ||
                (asignadoSeleccionado === "no_asignado" && !item.empleado_id_asignado);

            const coincideArea = !areaSeleccionada || item.area === areaSeleccionada;

            return coincideBusqueda && coincideEstado && coincideAsignado && coincideArea;
        });

        totalPages = Math.ceil(filteredData.length / itemsPerPage);
        if (currentPage > totalPages) currentPage = totalPages || 1;
        if (currentPage < 1) currentPage = 1;

        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedItems = filteredData.slice(startIndex, endIndex);

        renderPaginationControls();

        if (!paginatedItems.length) {
            tbody.innerHTML = `<tr><td colspan="12" style="text-align: center;">No se encontraron resultados.</td></tr>`;
            return;
        }

        tbody.innerHTML = "";

        paginatedItems.forEach(item => {
            const fechaCompra = item.fecha_compra ? item.fecha_compra.split("T")[0] : "-";
            const marca = item.marca || "-";
            const modelo = item.modelo || "-";

            let incidenciasHtml = `<span style="color: #ccc;">0</span>`;
            if (item.total_incidencias > 0) {
                incidenciasHtml = `<span style="color: red; font-weight: bold; font-size: 1.2em;">${item.total_incidencias} 🛠️</span>`;
            }

            // --- 1. PREPARAR ELEMENTOS (Estado, Propietario, Historial) ---
            
            // Selector Estado
            const estadoSelect = document.createElement("select");
            estadoSelect.className = "estado-select";
            ["Disponible", "Pérdida"].forEach(estado => {
                const option = document.createElement("option");
                option.value = estado;
                option.textContent = estado;
                if (item.estado === estado) option.selected = true;
                estadoSelect.appendChild(option);
            });
            const btnSaveEstado = document.createElement("button");
            btnSaveEstado.textContent = "💾";
            btnSaveEstado.className = "btn-icon btn-blue";
            btnSaveEstado.onclick = () => actualizarEstado(item.id, estadoSelect.value);

            // Selector Propietario
            const propietarioSelect = document.createElement("select");
            propietarioSelect.className = "propietario-select";
            const defaultOp = document.createElement("option");
            defaultOp.value = "";
            defaultOp.textContent = "Seleccionar...";
            defaultOp.selected = !item.empleado_id_asignado;
            defaultOp.disabled = true;
            propietarioSelect.appendChild(defaultOp);
            Object.keys(empleadosMap).forEach(id => {
                const option = document.createElement("option");
                option.value = id;
                option.textContent = empleadosMap[id].nombre;
                if (String(item.empleado_id_asignado) === String(id)) option.selected = true;
                propietarioSelect.appendChild(option);
            });
            const btnSaveProp = document.createElement("button");
            btnSaveProp.textContent = "💾";
            btnSaveProp.className = "btn-icon btn-green";
            btnSaveProp.onclick = () => {
                if(!propietarioSelect.value) return Swal.fire("Aviso", "Selecciona un empleado primero", "warning");
                asignarNuevoActivo(item.id, propietarioSelect.value);
            };

            // Botón Historial
            const btnHistorial = document.createElement("button");
            btnHistorial.innerHTML = "📜";
            btnHistorial.className = "btn-icon btn-gray";
            btnHistorial.onclick = () => verHistorial(item.id, item.ItemName);

            // --- 2. CONSTRUIR FILA ---
            const row = document.createElement("tr");

            // Celdas de Texto (Columnas 1-9)
            row.innerHTML = `
                <td>${item.ItemCode || "S/N"}</td>
                <td><strong style="color:var(--primary-color)">${item.ItemName || "N/A"}</strong></td>
                <td>${marca}</td>
                <td>${modelo}</td>
                <td>${fechaCompra}</td>
                <td>${item.Price ? (item.Currency === 'PEN' ? 'S/' : '$') + parseFloat(item.Price).toFixed(2) : "-"}</td>
                <td>${item.Currency || "USD"}</td>
                <td>${item.area || '<span class="badge gray">Sin Área</span>'}</td>
                <td class="text-center">${incidenciasHtml}</td>
            `;

            // --- 3. AGREGAR CELDAS INTERACTIVAS (EN EL NUEVO ORDEN) ---

            // A) Columna Asignado a
            const tdAsignacion = document.createElement("td");
            if (item.estado === "Pérdida") {
                tdAsignacion.innerHTML = `<span class="badge red" style="background:#ffcccc; color:#cc0000; padding:2px 6px; border-radius:4px; font-size:11px;">No Asignable</span>`;
            } else {
                const divAsig = document.createElement("div");
                divAsig.style.display = "flex";
                divAsig.style.gap = "5px";
                divAsig.style.alignItems = "center";
                divAsig.appendChild(propietarioSelect);
                divAsig.appendChild(btnSaveProp);
                tdAsignacion.appendChild(divAsig);
            }
            row.appendChild(tdAsignacion);

            // B) Columna Historial
            const tdHistorial = document.createElement("td");
            tdHistorial.style.textAlign = "center";
            tdHistorial.appendChild(btnHistorial);
            row.appendChild(tdHistorial);

            // C) Columna Estado (AHORA AL FINAL)
            const tdEstado = document.createElement("td");
            const divEstado = document.createElement("div");
            divEstado.style.display = "flex";
            divEstado.style.gap = "5px";
            divEstado.style.alignItems = "center";
            divEstado.appendChild(estadoSelect);
            divEstado.appendChild(btnSaveEstado);
            tdEstado.appendChild(divEstado);
            row.appendChild(tdEstado);

            // Agregar fila a la tabla
            tbody.appendChild(row);
        });

    } catch (error) {
        console.error("❌ Error al cargar activos:", error);
        tbody.innerHTML = `<tr><td colspan="12" style="text-align: center; color: red;">Error de conexión. Intente recargar.</td></tr>`;
    }
};

// --- RENDER PAGINATION ---
const renderPaginationControls = () => {
    let paginationContainer = document.getElementById("pagination-controls");
    if (!paginationContainer) {
        const tableContainer = document.querySelector(".table-container") || document.querySelector(".data-table");
        if (tableContainer) {
            paginationContainer = document.createElement("div");
            paginationContainer.id = "pagination-controls";
            paginationContainer.className = "pagination-controls";
            paginationContainer.style.marginTop = "15px";
            paginationContainer.style.display = "flex";
            paginationContainer.style.justifyContent = "center";
            paginationContainer.style.gap = "15px";
            paginationContainer.style.alignItems = "center";
            tableContainer.parentNode.insertBefore(paginationContainer, tableContainer.nextSibling);
        } else { return; }
    }

    paginationContainer.innerHTML = "";

    const createBtn = (text, onClick, disabled) => {
        const btn = document.createElement("button");
        btn.textContent = text;
        btn.className = "btn-pagination";
        btn.disabled = disabled;
        btn.onclick = onClick;
        return btn;
    };

    paginationContainer.appendChild(createBtn("⬅ Anterior", () => {
        if (currentPage > 1) { currentPage--; loadActivos(searchInput ? searchInput.value.trim() : ""); }
    }, currentPage === 1));

    const pageInfo = document.createElement("span");
    pageInfo.style.fontWeight = "bold";
    pageInfo.textContent = ` Página ${currentPage} de ${totalPages > 0 ? totalPages : 1} `;
    paginationContainer.appendChild(pageInfo);

    paginationContainer.appendChild(createBtn("Siguiente ➡", () => {
        if (currentPage < totalPages) { currentPage++; loadActivos(searchInput ? searchInput.value.trim() : ""); }
    }, currentPage >= totalPages));
};

// --- EXPORTAR A PDF (CON INCIDENCIAS Y ASIGNADO) ---
async function exportarPDF() {
    try {
        const response = await fetch(API_URL, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
        const activos = await response.json();
        
        const estVal = estadoFilter ? estadoFilter.value : "";
        const asigVal = asignadoFilter ? asignadoFilter.value : "";
        const areaVal = areaFilter ? areaFilter.value : "";

        let data = activos;
        if (estVal) data = data.filter(a => a.estado === estVal);
        if (areaVal) data = data.filter(a => a.area === areaVal);
        if (asigVal === "asignado") data = data.filter(a => a.empleado_id_asignado && a.estado !== "Pérdida");
        else if (asigVal === "no_asignado") data = data.filter(a => !a.empleado_id_asignado);

        const jspdfLib = window.jspdf || window.jsPDF;
        if (!jspdfLib) return Swal.fire("Error", "Librería PDF no cargada", "error");

        const { jsPDF } = jspdfLib.umd ? jspdfLib.umd : (typeof jspdfLib === 'function' ? { jsPDF: jspdfLib } : jspdfLib);
        const doc = new jsPDF('l', 'mm', 'a4'); // Landscape (Horizontal)

        doc.setFontSize(14);
        doc.text("Reporte de Activos TI", 14, 15);
        doc.setFontSize(10);
        doc.text(`Fecha: ${new Date().toLocaleString()}`, 14, 22);
        
        doc.autoTable({
            // ✅ AGREGAMOS LAS COLUMNAS NUEVAS EN EL ENCABEZADO
            head: [["Serie", "Equipo", "Marca", "Modelo", "Estado", "Área", "Incid.", "Asignado a", "Moneda", "Precio"]],
            body: data.map(a => [
                a.ItemCode || "-",
                a.ItemName || "-",
                a.marca || "-",
                a.modelo || "-",
                a.estado || "-",
                a.area || "Sin Asignar",
                // ✅ DATOS NUEVOS
                a.total_incidencias || 0,
                a.nombre_empleado || "No Asignado",
                // DATOS FINANCIEROS AL FINAL
                a.Currency || "USD",
                (parseFloat(a.Price) || 0).toFixed(2) // Precio corregido
            ]),
            startY: 28,
            theme: 'grid',
            styles: { fontSize: 8 }, // Letra pequeña para que quepa todo
            headStyles: { fillColor: [41, 128, 185] },
            columnStyles: {
                0: { cellWidth: 25 }, // Serie
                1: { cellWidth: 25 }, // Equipo
                7: { cellWidth: 35 }  // Asignado a (Más espacio para el nombre)
            }
        });

        doc.save("reporte_activos_completo.pdf");
    } catch (e) {
        console.error(e);
        Swal.fire("Error", "Fallo al generar PDF: " + e.message, "error");
    }
}

// --- EXPORTAR A EXCEL (CON ASIGNADO A Y FORMATO CORRECTO) ---
async function exportarExcel() {
    try {
        const response = await fetch(API_URL, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
        const activos = await response.json();
        
        // Aplicamos los mismos filtros que en pantalla (Opcional, si quieres exportar solo lo que ves)
        // Si quieres exportar TODO siempre, puedes borrar este bloque de filtros.
        const estVal = estadoFilter ? estadoFilter.value : "";
        const asigVal = asignadoFilter ? asignadoFilter.value : "";
        const areaVal = areaFilter ? areaFilter.value : "";
        
        let data = activos;
        if (estVal) data = data.filter(a => a.estado === estVal);
        if (areaVal) data = data.filter(a => a.area === areaVal);
        if (asigVal === "asignado") data = data.filter(a => a.empleado_id_asignado && a.estado !== "Pérdida");
        else if (asigVal === "no_asignado") data = data.filter(a => !a.empleado_id_asignado);

        if (typeof XLSX === 'undefined') return Swal.fire("Error", "Librería Excel no cargada", "error");

        // Definimos las filas
        const rows = [
            // 1. Encabezados (Igual que el PDF)
            ["Código", "Nombre", "Marca", "Modelo", "Fecha Compra", "Estado", "Área", "Incidencias", "Asignado a", "Moneda", "Precio"],
            
            // 2. Datos Mapeados
            ...data.map(a => [
                a.ItemCode || "-",
                a.ItemName || "-",
                a.marca || "-",
                a.modelo || "-",
                a.fecha_compra ? a.fecha_compra.split("T")[0] : "-",
                a.estado || "-",
                a.area || "Sin Área",
                a.total_incidencias || 0,
                a.nombre_empleado || "No Asignado", // ✅ NUEVO CAMPO AGREGADO
                a.Currency || "USD",
                parseFloat(a.Price) || 0.00 // ✅ Importante: Número puro para que Excel funcione bien
            ])
        ];

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet(rows);

        // (Opcional) Ajustar ancho de columnas para que se vea bonito al abrir
        const wscols = [
            {wch: 15}, // Código
            {wch: 20}, // Nombre
            {wch: 15}, // Marca
            {wch: 15}, // Modelo
            {wch: 12}, // Fecha
            {wch: 12}, // Estado
            {wch: 15}, // Área
            {wch: 10}, // Incidencias
            {wch: 25}, // Asignado a (Ancho extra para nombre completo)
            {wch: 8},  // Moneda
            {wch: 12}  // Precio
        ];
        ws['!cols'] = wscols;

        XLSX.utils.book_append_sheet(wb, ws, "Inventario");
        XLSX.writeFile(wb, "inventario_completo.xlsx");

    } catch (e) {
        console.error(e);
        Swal.fire("Error", "Fallo al exportar Excel", "error");
    }
}

// --- EVENT LISTENERS ---
document.addEventListener("DOMContentLoaded", () => {
    loadActivos();

    if (searchButton) searchButton.addEventListener("click", () => { currentPage = 1; loadActivos(searchInput.value.trim()); });
    if (searchInput) searchInput.addEventListener("keyup", (e) => { 
        if(e.key === "Enter") { currentPage = 1; loadActivos(searchInput.value.trim()); }
    });
    
    [estadoFilter, asignadoFilter, areaFilter].forEach(filtro => {
        if(filtro) filtro.addEventListener("change", () => { currentPage = 1; loadActivos(searchInput ? searchInput.value.trim() : ""); });
    });

    const setupModal = () => {
        const exportModal = document.getElementById("exportModal");
        if(!exportModal) return;

        document.getElementById("btn-exportar-todo")?.addEventListener("click", () => exportModal.style.display = "flex");
        document.getElementById("modal-close")?.addEventListener("click", () => exportModal.style.display = "none");
        
        document.getElementById("btn-confirm-pdf")?.addEventListener("click", async () => {
            exportModal.style.display = "none";
            Swal.fire({ title: 'Generando PDF...', didOpen: () => Swal.showLoading() });
            await exportarPDF();
            Swal.close();
        });

        document.getElementById("btn-confirm-excel")?.addEventListener("click", async () => {
            exportModal.style.display = "none";
            Swal.fire({ title: 'Generando Excel...', didOpen: () => Swal.showLoading() });
            await exportarExcel();
            Swal.close();
        });

        window.onclick = (e) => { if (e.target == exportModal) exportModal.style.display = "none"; };
    };
    setupModal();
});

// --- VER HISTORIAL (SOLO FECHA Y EMPLEADO) ---
async function verHistorial(id, nombre) {
    try {
        Swal.fire({ title: 'Cargando historial...', didOpen: () => Swal.showLoading() });

        const res = await fetch(`api/activos/${id}/historial`, { 
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } 
        });
        
        if(!res.ok) throw new Error("Error en API");
        const data = await res.json();
        
        Swal.close();

        // 1. Cabecera con SOLO 2 columnas
        let html = `<div style="max-height: 300px; overflow-y: auto;">
                    <table style="width:100%; text-align:left; border-collapse: collapse;">
                      <thead>
                        <tr style="background:#f4f4f4; border-bottom: 2px solid #ddd;">
                            <th style="padding:8px;">Fecha Asignación</th>
                            <th style="padding:8px;">Empleado</th>
                        </tr>
                      </thead>
                      <tbody>`;
        
        if (data.length === 0) {
            html += `<tr><td colspan="2" style="padding:10px; text-align:center;">Sin movimientos registrados.</td></tr>`;
        } else {
            // 2. Filas con SOLO Fecha y Nombre
            data.forEach(mov => {
                const desde = mov.fecha_asignacion 
                    ? new Date(mov.fecha_asignacion).toLocaleDateString() 
                    : "-";
                
                html += `<tr style="border-bottom: 1px solid #eee;">
                            <td style="padding:8px; color:#555;">${desde}</td>
                            <td style="padding:8px; font-weight:bold;">${mov.nombre_empleado || "Desconocido"}</td>
                         </tr>`;
            });
        }
        html += `</tbody></table></div>`;

        Swal.fire({
            title: `Historial: ${nombre}`,
            html: html,
            width: '600px', // Un poco más angosto ya que tiene menos columnas
            showCloseButton: true,
            focusConfirm: false
        });
    } catch (e) {
        Swal.fire("Error", "No se pudo cargar el historial", "error");
    }
}