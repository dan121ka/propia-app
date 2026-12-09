# PropIA — Portal Inmobiliario Inteligente con Agente de IA Generativa

Portal inmobiliario web desarrollado bajo arquitectura desacoplada **FrontEnd (Angular v22.2 Standalone + RxJS + Signals)** y **BackEnd (Node.js + Express + MySQL)**, integrado con un asistente conversacional impulsado por **Ollama y Gemma 3** con respuestas en tiempo real mediante **Server-Sent Events (SSE)**.

- **Demo Web (GitHub Pages):** [https://dan121ka.github.io/propia-app/](https://dan121ka.github.io/propia-app/) *(modo catálogo interactivo y fallback local cuando no hay servidor backend local conectado)*
- **Repositorio Oficial:** [https://github.com/dan121ka/propia-app](https://github.com/dan121ka/propia-app)

---

## Estructura del Proyecto

```text
propia-app/
├── backend/                     # API REST + Streaming SSE en Node.js y Express
│   ├── database/schema.sql      # Esquema relacional MySQL (base de datos propia_db)
│   ├── src/
│   │   ├── config/database.js   # Pool de conexiones MySQL (XAMPP puerto 3306)
│   │   ├── controllers/         # Controladores REST y chatbot Ollama Gemma 3
│   │   ├── middlewares/         # CORS, validación JSON y manejo de errores
│   │   ├── models/              # Modelos de las 7 tablas MySQL
│   │   └── routes/              # Rutas /api/* y /api/chatbot/stream
│   └── .env.example             # Plantilla de variables de entorno
├── src/                         # FrontEnd Angular Standalone + RxJS + Signals
├── frontend/                    # Copia independiente del FrontEnd
├── docs/                        # Compilado de producción para GitHub Pages
├── AGENTE_IA.md                 # Documentación técnica del Agente de IA
├── Informe_Proyecto_Procesual_PropIA_APA7.docx  # Informe académico en formato APA 7
├── iniciar-backend.bat          # Inicio rápido del servidor Node.js
├── iniciar-frontend.bat         # Inicio rápido de Angular (ng serve)
└── iniciar-todo.bat             # Arranque conjunto BackEnd + FrontEnd
```

---

## Base de Datos MySQL (`propia_db`)

El esquema completo se encuentra en `backend/database/schema.sql` e incluye 7 tablas editables desde phpMyAdmin (XAMPP):
1. `configuracion`
2. `servicios`
3. `especialidades` (catálogo de inmuebles)
4. `nosotros`
5. `precios`
6. `galeria`
7. `contactos`

---

## Ejecución Local Completa (FrontEnd + BackEnd + MySQL + Ollama)

1. Iniciar **MySQL** en **XAMPP Control Panel** (puerto `3306`) e importar `backend/database/schema.sql`.
2. Verificar que **Ollama** esté activo localmente con el modelo `gemma3` (`ollama pull gemma3`).
3. Configurar `backend/.env` tomando como base `backend/.env.example`.
4. Ejecutar `iniciar-todo.bat` (o iniciar manualmente `backend` en puerto `3000` y `npm start` en puerto `4200`).
