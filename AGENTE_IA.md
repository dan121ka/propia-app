# PropIA — Documentación del Agente de Inteligencia Artificial

> **Proyecto:** PropIA (Portal Inmobiliario Inteligente)  
> **Evaluación:** Evaluación Procesual H3 — Desarrollo del Frontend utilizando Agentes de IA y Angular  
> **Tecnologías:** Angular v17+, RxJS (BehaviorSubject, Observables, async pipe), TypeScript, HTML5/CSS3 moderno  

---

## 1. Identificación y Propósito del Agente

- **Nombre del Agente:** *PropIA Agent* (Agente Inteligente de Tasación y Recomendación Inmobiliaria)
- **Tipo de Agente:** Agente reactivo basado en objetivos y conocimiento de mercado (Rule-based & Semantic Inference Agent).
- **Objetivo Principal:** Interpretar requerimientos y necesidades expresadas en lenguaje natural por usuarios que buscan alquilar o comprar un inmueble, realizar inferencias de mercado (viabilidad de precios, conveniencia de zonas) y transformar dicha intención en filtros estructurados que controlan dinámicamente el catálogo de propiedades.

---

## 2. Arquitectura del Sistema

La solución está construida bajo el paradigma **Frontend Reactivo Desacoplado** utilizando Angular v17+ con **Standalone Components**:

```
+--------------------------------------------------------------------------+
|                                  PropIA                                  |
+------------------------------------+-------------------------------------+
|      AiAssistantComponent          |       PropertyCatalogComponent      |
|    (Chatbot Interactivo UI)        |       (Catálogo Reactivo UI)        |
+------------------------------------+-------------------------------------+
                  |                                     ^
       analyzeRequest(userInput)                        | activeFilters$
                  |                                     | (pipe async)
                  v                                     |
+--------------------------------------------------------------------------+
|                               AiService                                  |
|   - Motor de análisis de lenguaje natural (NLP heurístico)               |
|   - Estado Global Reactivo: BehaviorSubject<PropertyFilter>              |
+--------------------------------------------------------------------------+
```

### Componentes Clave:
1. **`AiService` (`src/app/ai.ts`)**:
   - Actúa como el **cerebro central** del agente.
   - Expone `activeFilters$` mediante un `BehaviorSubject<PropertyFilter>` para asegurar que cualquier componente de la aplicación conozca el estado actual de búsqueda.
   - Procesa la entrada del usuario mediante el método `analyzeRequest(userInput: string): Observable<AiResponse>`, simulando asincronía y latencia de red con operadores RxJS (`delay`, `tap`).

2. **`AiAssistantComponent` (`src/app/ai-assistant/ai-assistant.ts`)**:
   - Componente Standalone con template y estilos incrustados (`inline`).
   - Provee una interfaz conversacional limpia con historial de mensajes (Usuario vs. Agente), avatares, chips de sugerencias rápidas e indicadores de carga durante la deliberación de la IA.

3. **`PropertyCatalogComponent` (`src/app/property-catalog/property-catalog.ts`)**:
   - Componente Standalone consumidor del estado reactivo.
   - Se suscribe de forma declarativa y asíncrona a `activeFilters$` mediante el **pipe `async`** en su template.
   - Filtra y renderiza dinámicamente tarjetas interactivas de propiedades (precio, zona, especificaciones, amenidades con íconos).

---

## 3. Procesamiento de Lenguaje Natural (Reglas e Inferencias)

El agente evalúa semánticamente el mensaje del usuario y toma decisiones de asesoramiento y filtrado:

| Entrada del Usuario (Ejemplo) | Inferencia y Razonamiento de la IA | Filtros Generados (`JSON`) | Comportamiento en Catálogo |
| :--- | :--- | :--- | :--- |
| **"Quiero una casa para perros por $500"** (Contiene `500` y `perros`/`mascota`) | Detecta que el centro excede dicho presupuesto ($700+). Recomienda zonas periféricas con patio y espacio verde. | `{ maxPrice: 500, features: ['patio', 'mascotas'] }` | Muestra exclusivamente las casas periféricas de $450-$500 aptas para mascotas. |
| **"Departamentos en el centro"** | Identifica el tipo (`departamento`) y la zona (`centro`). | `{ type: 'departamento', zone: 'centro' }` | Muestra opciones de departamentos céntricos. |
| **"Casa con piscina"** | Identifica amenidad premium (`piscina`). | `{ features: ['piscina'] }` | Filtra propiedades que disponen de piscina privada. |
| **"Mostrar todo el catálogo" / "Limpiar"** | Infiere reseteo de la sesión. | `{}` | Restablece todo el inventario disponible. |
| **"Presupuesto máximo $600"** | Extrae mediante Regex el valor numérico monetario. | `{ maxPrice: 600 }` | Filtra todo inmueble con precio menor o igual a $600. |

---

## 4. Flujo de Datos Reactivo con RxJS

```mermaid
sequenceDiagram
    autonumber
    actor Usuario
    participant Chat as AiAssistantComponent
    participant Service as AiService (BehaviorSubject)
    participant Catalogo as PropertyCatalogComponent (Pipe Async)

    Usuario->>Chat: Ingresa mensaje ("Casa para perros por $500")
    Chat->>Service: analyzeRequest("Casa para perros por $500")
    Note over Service: Procesa reglas semánticas y calcula filtros
    Service-->>Chat: Emite Observable<AiResponse> tras delay
    Service->>Service: activeFiltersSubject.next({ maxPrice: 500, features: ['patio', 'mascotas'] })
    Service-->>Catalogo: activeFilters$ notifica a los suscriptores
    Note over Catalogo: Pipe async recalcula filteredProperties$
    Catalogo->>Usuario: Vista actualizada con 3 casas periféricas coincidentes
    Chat->>Usuario: Muestra burbuja con recomendación de zona periférica
```

---

## 5. Guión Sugerido para el Video Explicativo (2 - 3 Minutos)

Para cumplir con el requisito de **"Video corto de la App explicando el Proyecto"**, te sugerimos seguir esta pauta al grabar la pantalla y tu voz:

### Minuto 0:00 - 0:40: Introducción del Proyecto
- **Qué decir:** *"Hola, en esta presentación expongo el avance de la Evaluación Procesual H3 del proyecto 'PropIA', un portal inmobiliario inteligente desarrollado en Angular v17+ y RxJS."*
- **Qué mostrar:** Pantalla principal de la aplicación corriendo en el navegador (`localhost:4200`), mostrando la división entre el Asistente de IA a la izquierda y el Catálogo de Inmuebles a la derecha.

### Minuto 0:41 - 1:30: Demostración del Agente en Vivo
- **Qué hacer:** 
  1. Escribir en el chat: `Necesito una casa para perros por $500` (o hacer clic en el chip rápido correspondiente).
  2. Presionar **Enviar**.
  3. Señalar la animación de carga mientras el agente analiza el mercado.
  4. Leer la respuesta del agente: *"Para un presupuesto de $500 con mascotas, el centro está sobrevalorado... Te sugiero estas opciones periféricas con patio..."*
  5. Mostrar cómo a la derecha el catálogo se actualizó inmediatamente mostrando las propiedades en Zona Periférica de $450 y $500 con las etiquetas `#patio` y `#mascotas`.
  6. Escribir `Mostrar todo el catálogo` o pulsar `Limpiar` para demostrar cómo reacciona nuevamente el catálogo en tiempo real.

### Minuto 1:31 - 2:30: Explicación del Código Fuente
- **En `src/app/ai.ts`:** Explicar el servicio `AiService`, el uso de `BehaviorSubject` para el estado global reactivo `activeFilters$` y la lógica en `analyzeRequest()` con el caso de $500 y perros.
- **En `src/app/ai-assistant/ai-assistant.ts`:** Explicar que es un Standalone Component con `FormsModule` y `CommonModule`, mostrando la llamada al observable del servicio.
- **En `src/app/property-catalog/property-catalog.ts`:** Mostrar cómo se consume `activeFilters$` usando el pipe `async` en el HTML, garantizando cero fugas de memoria y reactividad pura.

### Minuto 2:31 - 2:50: Conclusión
- **Qué decir:** *"Con esto se demuestra la integración exitosa de Agentes de IA en el Frontend utilizando las mejores prácticas de Angular Standalone y programación reactiva con RxJS."*

---

## 6. Arquitectura Fullstack: Backend Node.js, MySQL y Ollama Gemma 3

El proyecto cuenta con una separación limpia entre **Frontend (Angular)** y **Backend (Node.js/Express)**, conectado a una base de datos relacional y a un modelo local de IA:

1. **Frontend (`D:\propia-app\` y `D:\propia-app\frontend\`)**:
   - Desarrollado en **Angular v17+** con componentes Standalone (`App`, `AiAssistantComponent`, `PropertyCatalogComponent`).
   - Comunicación mediante `HttpClient` (`ApiService`) consumiendo los endpoints REST de Node.js.
   - Sincronización reactiva con `RxJS` (`BehaviorSubject`).

2. **Backend (`D:\propia-app\backend\`)**:
   - Desarrollado en **Node.js** con **Express**, estructurado en capas limpias (`src/models/`, `src/controllers/`, `src/routes/`, `src/config/`).
   - Archivo de entorno `.env` en el puerto `3000`.
   - Conexión a base de datos mediante pool de conexiones `mysql2/promise`.

3. **Base de Datos MySQL (`propia_db` en XAMPP)**:
   - Configurada y activa en el puerto `3306` de XAMPP.
   - Estructura normalizada con 7 tablas editables desde phpMyAdmin:
     - `configuracion`: Metadatos del portal inmobiliario.
     - `servicios`: 6 servicios inmobiliarios profesionales.
     - `especialidades`: Catálogo de inmuebles (casas, departamentos, dúplex, precios, amenidades).
     - `nosotros`: Historia, misión, visión y tecnología.
     - `precios`: Planes de suscripción y publicación inmobiliaria.
     - `galeria`: Fotografías de sedes y proyectos inmobiliarios.
     - `contactos`: Registro directo de consultas y prospectos desde el formulario web.

4. **Chatbot con Ollama y Gemma 3**:
   - Conexión local a Ollama en `http://127.0.0.1:11434` utilizando el modelo `gemma3`.
   - Inyección contextual del inventario de MySQL para que el modelo responda con información verídica y actualizada del mercado inmobiliario.
   - Extracción de filtros semánticos y fallback inteligente con degradación elegante.

---

## 7. Comandos de Ejecución

Para iniciar el sistema completo:

```bash
# 1. Iniciar la Base de Datos
# Abrir XAMPP Control Panel y hacer clic en 'Start' en el modulo MySQL (puerto 3306).

# 2. Iniciar el Backend (Node.js)
cd D:\propia-app\backend
npm start
# O ejecutar: D:\propia-app\iniciar-backend.bat
# Servidor activo en http://localhost:3000

# 3. Iniciar el Frontend (Angular)
cd D:\propia-app
npm start
# O ejecutar: D:\propia-app\iniciar-frontend.bat
# Aplicacion web en http://localhost:4200
```

