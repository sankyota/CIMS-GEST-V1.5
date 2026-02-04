# 🖥️ CIaMS GESTOR v1.5 (Zepellin Edition)

**Sistema Integral de Gestión de Activos TI, Incidencias y Capital Humano potenciado por Inteligencia Artificial.**

![Versión](https://img.shields.io/badge/Versión-1.5.0-blue?style=for-the-badge)
![Codename](https://img.shields.io/badge/Codename-Zepellin-orange?style=for-the-badge)
![Estado](https://img.shields.io/badge/Estado-Producción-success?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Stack-Node.js%20|%20MySQL%20|%20Groq%20AI-blueviolet?style=for-the-badge)

CIaMS GESTOR centraliza el control de hardware, soporte técnico y administración de personal de TI. Esta versión introduce mejoras significativas en la experiencia móvil, reportes avanzados y diagnósticos por IA más precisos.


---

## 🚀 Novedades de la Versión 1.5 (Zepellin)

### 📱 Experiencia Móvil Total
* **Diseño Responsive Mejorado**: Tablas con scroll horizontal inteligente y tarjetas adaptativas que permiten gestionar activos desde cualquier celular o tablet sin romper el diseño.
* **Botones Táctiles**: Áreas de clic optimizadas para interfaces touch.

### 📄 Reportes Inteligentes
* **PDFs en Horizontal (Landscape)**: Los reportes de incidencias ahora se generan en formato horizontal para acomodar descripciones largas sin romper la maquetación.
* **Limpieza de Datos**: Historiales depurados que muestran solo la información relevante (Empleado y Fecha), eliminando redundancias visuales como "Vigente".
* **Excel con Tipado**: Las exportaciones a Excel ahora respetan los formatos numéricos para permitir cálculos inmediatos.

### 🎨 Hub de Configuración y Entretenimiento
* **Zona Arcade 🕹️**: Módulo integrado con **Snake** y **Pong vs CPU** (Canvas HTML5) para pausas activas del personal.
* **Temas Persistentes**: Personalización de colores de interfaz guardada en el navegador.

---

## 🧠 Características Principales

### 1. Inteligencia Artificial (Groq / Llama-3)
* **Diagnóstico Técnico Nivel 3**: Al reportar una falla, la IA analiza la descripción y genera un JSON estructurado con:
    * 🩺 Diagnóstico probable.
    * 🛠️ Pasos de solución técnicos.
    * 📉 Nivel de riesgo.
* **Chatbot Asistente**: Un asistente virtual "CIaMS-BOT" integrado que responde dudas sobre el uso del sistema y procesos internos.

### 2. Gestión de Activos (Ciclo de Vida)
* **Importación Masiva**: Carga de inventarios vía CSV con validación automática de áreas.
* **Trazabilidad**: Historial cronológico exacto de asignaciones por activo.
* **Alertas Visuales**: Semáforos de estado y contadores de incidencias acumuladas.

### 3. Seguridad Empresarial (Hardened)
* **Protección**: Implementación de `Helmet` (Cabeceras HTTP seguras), `HPP` (Polución de parámetros) y `Rate Limiting` (Anti-DDOS/Brute Force).
* **Autenticación**: JWT (JSON Web Tokens) seguros almacenados en Cookies HTTP-Only.

---

## 🛠️ Stack Tecnológico

* **Backend**: Node.js, Express.js.
* **Base de Datos**: MySQL (Optimizado con Stored Procedures para lógica de negocio).
* **Frontend**: HTML5, CSS3 (Variables CSS), JavaScript Vanilla (ES6+).
* **IA Engine**: SDK de OpenAI conectado a la infraestructura de Groq.
* **Librerías Clave**: `sweetalert2`, `jspdf-autotable`, `xlsx`, `bcrypt`, `select2`.

---

## ⚙️ Instalación Rápida

1.  **Clonar el repositorio e instalar dependencias:**
    ```bash
    npm install
    ```

2.  **Configurar `.env`:**
    ```env
    PORT=3000
    DB_HOST=localhost
    DB_USER=root
    DB_PASSWORD=tu_password
    DB_NAME=gestionactivosti
    JWT_SECRET=tu_clave_secreta
    OPENAI_API_KEY=gsk_tu_api_key_de_groq
    ```

3.  **Base de Datos:**
    * Ejecutar el script SQL `database/schema.sql` (asegurar creación de SPs).
    * Ejecutar `scripts/updatePasswords.js` si migras usuarios antiguos.

4.  **Iniciar:**
    ```bash
    npm start
    ```

---

## 📂 Estructura del Proyecto

ciams-gestor/ ├── config/ # Conexiones BD y JWT ├── controllers/ # Lógica de negocio (Activos, IA, Usuarios) ├── middleware/ # Seguridad (Auth, RateLimit, ErrorHandler) ├── public/ # Frontend (HTML/JS/CSS) │ ├── assets/ # Estilos e imágenes │ └── *.js # Lógica de cliente por módulo ├── routes/ # Endpoints API ├── utils/ # Manejo de errores y helpers └── server.js # Entry point


---

## 🤝 Soporte

Sistema desarrollado para optimizar la infraestructura ofimática.
**© 2026 CIaMS GESTOR** - *Versión 1.5.0 Stable*