# 🖥️ CIaMS GESTOR v1.6 (Zepellin Edition)

**Sistema Integral de Gestión de Activos TI, Incidencias y Capital Humano potenciado por Inteligencia Artificial y Trazabilidad de Auditoría.**

![Versión](https://img.shields.io/badge/Versión-1.6.0-blue?style=for-the-badge)
![Estado](https://img.shields.io/badge/Estado-Producción-success?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Stack-Node.js%20|%20MySQL%20|%20Groq%20AI-blueviolet?style=for-the-badge)
![Seguridad](https://img.shields.io/badge/Security-Hardened-red?style=for-the-badge)

CIaMS GESTOR es una plataforma *Enterprise* diseñada para centralizar el control del ciclo de vida del hardware, el soporte técnico y la administración del personal de TI. Combina herramientas tradicionales de inventario con análisis predictivo por IA, trazabilidad estricta y generación de reportes inteligentes.

---

## 🌟 Características Principales

### 🤖 1. Motor de Inteligencia Artificial (Llama-3 / Groq)
El sistema integra capacidades avanzadas de IA para automatizar el soporte técnico y el análisis de datos:
* **Diagnóstico Técnico de Nivel 3:** Al registrar una falla, la IA evalúa la descripción y emite un diagnóstico estructurado que incluye causa probable, pasos técnicos de solución y nivel de riesgo (Bajo, Medio, Alto).
* **Perfil de Salud y Predicción de Vida Útil:** Analiza el historial completo de incidencias de un equipo específico para emitir un dictamen técnico-financiero estricto (recomienda "MANTENER", "RENOVAR PRONTO" o "DAR DE BAJA").
* **Chatbot Asistente (CIaMS-BOT):** Un agente conversacional consciente de su entorno. Tiene acceso al manual del sistema y lee en tiempo real la tabla de auditoría para responder preguntas como *"¿Quién asignó un equipo hoy?"* o *"¿Qué incidencias se resolvieron recientemente?"*.

### 📦 2. Gestión del Ciclo de Vida de Activos
* **Control Total:** Registro manual o importación masiva de inventarios vía CSV con validación inteligente.
* **Lógica de Asignaciones:** Los activos se vinculan a un empleado y heredan automáticamente su Área (Gerencia, TI, Ventas, etc.). 
* **Trazabilidad de Historial:** Cada activo cuenta con una bitácora que registra cuándo y a quién fue asignado a lo largo del tiempo.
* **Estados Inteligentes:** Control de estado operativo ("Disponible" o "No disponible").
* **Generador de Etiquetas QR:** Creación e impresión de lotes de códigos QR para pegar en el hardware físico, listos para integrarse con aplicaciones de escaneo móvil.

### ⚠️ 3. Sistema de Ticketing (Incidencias)
* **Flujo Automatizado:** Al seleccionar un equipo averiado, el sistema auto-completa el empleado y el área afectados gracias al buscador optimizado (`Select2`).
* **Ciclo de Resolución:** Seguimiento del estado del ticket (🟡 Pendiente / En Proceso ➔ 🟢 Solucionado).
* **Tiempos de Respuesta:** Registro exacto de la fecha de reporte y la fecha de finalización del mantenimiento con identificadores de "N° Ticket".

### 🕵️‍♂️ 4. Módulo de Auditoría (Audit Logger)
* **Trazabilidad 360°:** Registra de forma invisible cada acción realizada en el sistema (`CREAR_ACTIVO`, `MODIFICAR_EMPLEADO`, `INICIAR_MANTENIMIENTO`, `ASIGNAR_ACTIVO`, etc.).
* **Seguridad de Datos:** Guarda fecha, hora, usuario, acción y un detalle descriptivo profundo traduciendo IDs a nombres reales (ej. *"Se asignó el equipo [LAP-001] al empleado: JUAN PEREZ"*).
* **Control de Acceso:** Historial visible única y exclusivamente para usuarios con rol de Administrador.

### 📱 5. Experiencia de Usuario (UX/UI)
* **Responsive Móvil Absoluto:** Tablas tipo "Sandwich" con scroll horizontal táctil (`-webkit-overflow-scrolling: touch`), tarjetas adaptativas y menús colapsables.
* **Ordenamiento Dinámico:** Tablas interactivas que permiten ordenar los datos (A-Z, Z-A) con un clic en las cabeceras (Código, Marca, Área).
* **Temas Persistentes:** Selección de paletas de colores guardadas en el `LocalStorage` del navegador.
* **Reportes Profesionales:** Exportación a PDF (formato *Landscape* con tipografía optimizada y leyenda de estados) y Excel (datos tipados numéricamente para cálculos rápidos).
* **Zona Arcade:** Pausa activa integrada con minijuegos (Snake, Pong vs CPU).

---

## 🔒 Arquitectura de Seguridad (Hardened)

El backend de CIaMS está protegido por múltiples capas de seguridad estándar de la industria:
1. **Helmet.js:** Inyección de cabeceras HTTP seguras (anti-clickjacking, XSS protection, HSTS, CSP).
2. **Rate Limiting:** Prevención de ataques de fuerza bruta (DDoS) global, específica para endpoints de creación y limitador estricto para el Login.
3. **HPP (HTTP Parameter Pollution):** Bloqueo de ataques por sobrecarga de parámetros en la URL.
4. **CORS Configurado:** Control estricto de orígenes permitidos según el entorno (`development` vs `production`).
5. **Autenticación JWT:** JSON Web Tokens firmados criptográficamente.
6. **Bcrypt Hashing:** Contraseñas encriptadas con salt dinámico en la base de datos MySQL.
7. **Control de Errores Centralizado:** Capa de middlewares (`errorHandler`, `dbErrorHandler`) que captura excepciones y evita la exposición de stack traces de la base de datos al cliente.

---

## 🛠️ Stack Tecnológico

**Backend:**
* Entorno: `Node.js`, `Express.js`
* Autenticación: `jsonwebtoken`, `bcrypt`
* Seguridad: `helmet`, `express-rate-limit`, `hpp`, `cors`
* Integraciones: `openai` SDK (Groq API)
* Archivos: `multer`, `csv-parser`

**Frontend:**
* Maquetación: `HTML5`, `CSS3` (Variables CSS, Flexbox/Grid)
* Lógica: `JavaScript Vanilla` (ES6+ Asíncrono)
* Librerías: `SweetAlert2` (Alertas interactivas), `jsPDF` + `jspdf-autotable` (Generación de PDF), `XLSX` (Excel), `Select2` (Buscadores con autocompletado), `QRCode.js` (Generación visual).

**Base de Datos:**
* `MySQL 8+` (Alta dependencia de *Stored Procedures* para encapsular la lógica transaccional).

---

## ⚙️ Instalación y Despliegue

### 1. Requisitos Previos
* Node.js (v14 o superior recomendado)
* Servidor MySQL (Local o en la nube)

### 2. Configuración del Entorno
Clona el repositorio e instala las dependencias:
```bash
git clone <tu-repositorio>
cd ciams-gestor
npm install

Crea un archivo .env en la raíz del proyecto basándote en el siguiente esquema:

# Configuración del Servidor
PORT=8100
NODE_ENV=development

# Base de Datos
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=gestionactivosti
DB_PORT=3306

# Seguridad
JWT_SECRET=tu_super_secreto_aqui_12345
ALLOWED_ORIGINS=[https://tudominio.com](https://tudominio.com)

# Inteligencia Artificial
OPENAI_API_KEY=gsk_tu_llave_de_groq_aqui

3. Base de Datos
Importa el esquema de la base de datos.

Asegúrate de ejecutar los scripts de creación de todos los Procedimientos Almacenados (Stored Procedures).

Verifica la existencia de las tablas clave (especialmente auditoria_acciones para el logger).

(Opcional): Si migras usuarios con contraseñas en texto plano, ejecuta node scripts/updatePasswords.js para encriptarlas con Bcrypt.

4. Ejecución
Para iniciar el servidor en modo desarrollo (con recarga automática):

npm run dev


Para entorno de producción (Recomendado usar PM2):

npm install -g pm2
pm2 start server.js --name "ciams-gestor"
pm2 save


📂 Estructura del Código Fuente
ciams-gestor/
├── config/              # Conexiones a BD y configuraciones globales (JWT)
├── controllers/         # Controladores MVC (Activos, Empleados, Incidencias, IA, Auditoría)
├── middleware/          # Capas de interceptación (Auth, RateLimiter, Helmet, Logger, ErrorHandler)
├── public/              # Frontend (Archivos estáticos, HTML, JS por módulo, CSS global)
├── routes/              # Declaración de endpoints REST de la API
├── utils/               # Helpers globales (Manejador de Errores DB, Central de Auditoría)
├── scripts/             # Tareas de mantenimiento (Ej. Hashing de passwords)
├── server.js            # Punto de entrada de la aplicación Express
├── package.json         # Dependencias del proyecto
└── .env                 # Variables de entorno (Ignorado en Git)


🤝 Soporte y Créditos
Sistema diseñado a medida para revolucionar y optimizar los flujos de trabajo de los departamentos de Tecnologías de la Información.

© 2026 CIaMS GESTOR - Versión 1.6.0 Stable
