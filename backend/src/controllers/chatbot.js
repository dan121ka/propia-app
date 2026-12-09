const Configuracion = require('../models/configuracion');
const Servicios = require('../models/servicios');
const Especialidades = require('../models/especialidades');
const Precios = require('../models/precios');

const OLLAMA_URL = (process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'gemma3';
const OLLAMA_TIMEOUT_MS = Number(process.env.OLLAMA_TIMEOUT_MS || 30000);
const OLLAMA_KEEP_ALIVE = process.env.OLLAMA_KEEP_ALIVE || '30m';
const MAX_PROMPT_LENGTH = 3000;
const CACHE_TTL_MS = 60000;

let cachedDbData = null;
let lastCacheUpdate = 0;

async function getLivePropIAData() {
  const now = Date.now();
  if (cachedDbData && (now - lastCacheUpdate) < CACHE_TTL_MS) {
    return cachedDbData;
  }

  try {
    const [configRes, servicios, especialidades, precios] = await Promise.all([
      Configuracion.getAll().catch(() => ({ map: {} })),
      Servicios.getAll().catch(() => []),
      Especialidades.getAll().catch(() => []),
      Precios.getAll().catch(() => []),
    ]);

    cachedDbData = {
      config: configRes.map || {},
      servicios: Array.isArray(servicios) ? servicios : [],
      especialidades: Array.isArray(especialidades) ? especialidades : [],
      precios: Array.isArray(precios) ? precios : [],
    };
    lastCacheUpdate = now;
    return cachedDbData;
  } catch (error) {
    console.warn('[Chatbot] Error consultando BD propia_db:', error.message);
    if (cachedDbData) return cachedDbData;

    return {
      config: {
        sitio_nombre: 'PropIA - Portal Inmobiliario Inteligente',
        direccion: 'Av. América y Pando, Edificio SkyTower Piso 4, Cochabamba, Bolivia',
        horario: 'Lunes a Viernes: 08:30 - 19:30 | Sábados: 09:00 - 14:00',
        telefono: '+591 4 489-0123',
        whatsapp: '+591 70123456',
      },
      servicios: [],
      especialidades: [],
      precios: [],
    };
  }
}

function buildCompactSystemPrompt(data) {
  const { config, servicios, especialidades } = data;

  const propiedadesList = especialidades
    .slice(0, 8)
    .map(p => `${p.nombre} (${p.zona}, ${p.tipo}, $${p.precio}/mes, ${p.features})`)
    .join(' | ');

  const serviciosList = servicios
    .slice(0, 6)
    .map(s => s.titulo)
    .join(', ') || 'Tasacion IA, Compra/Venta, Alquileres, Tours 360, Asesoria Legal';

  return `Asesor de "${config.sitio_nombre || 'PropIA'}" (Cochabamba). Dir: ${config.direccion || 'Av. America y Pando'}. Tel: ${config.telefono || '+591 4 489-0123'}.
Servicios: ${serviciosList}.
Propiedades: ${propiedadesList}.
Reglas:
- Si piden perros/mascotas cerca de $500, explica que el centro supera $700 y sugiere opciones perifericas con patio.
- Si piden piscina, destaca Residencia Premium Las Palmas ($1100).
- Sin emojis. Responde en maximo 2 oraciones cortas (45 palabras), claro y profesional.`;
}

function normalizeText(text) {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function cleanEmojis(text) {
  if (!text || typeof text !== 'string') return '';
  return text.replace(/[\uD83C-\uDBFF\uDC00-\uDFFF\u2600-\u27BF]/g, '');
}

function extractFilters(text) {
  const q = normalizeText(text);
  const filters = {};

  if (q.includes('todo') || q.includes('limpiar') || q.includes('reset') || q.includes('mostrar todas')) {
    return {};
  }

  const has500 = q.includes('500');
  const hasDogs = q.includes('perro') || q.includes('perros') || q.includes('mascota') || q.includes('mascotas');

  if (has500 && hasDogs) {
    return { maxPrice: 500, features: ['patio', 'mascotas'] };
  }

  if (q.includes('piscina') || q.includes('pileta')) {
    filters.features = ['piscina'];
  }

  if (q.includes('departamento') || q.includes('depto')) {
    filters.type = 'departamento';
  } else if (q.includes('casa') || q.includes('residencia')) {
    filters.type = 'casa';
  }

  if (q.includes('centro') || q.includes('centrico')) {
    filters.zone = 'Centro';
  } else if (q.includes('periferica') || q.includes('periferia')) {
    filters.zone = 'Periférica';
  }

  const priceMatch = q.match(/\$?(\d+)/);
  if (priceMatch && !filters.maxPrice) {
    filters.maxPrice = parseInt(priceMatch[1], 10);
  }

  return filters;
}

function smartFallback(question, dbData) {
  const q = normalizeText(question);
  const { config, servicios } = dbData;

  if (q.includes('500') && (q.includes('perro') || q.includes('perros') || q.includes('mascota') || q.includes('mascotas'))) {
    return 'Para un presupuesto de $500 con mascotas, la zona céntrica está sobrevalorada (promedio superior a $700). Le sugerimos nuestras opciones periféricas que cuentan con patio amplio, cerramiento perimetral y áreas verdes adaptadas para sus perros.';
  }

  if (q.includes('piscina') || q.includes('pileta')) {
    return 'Disponemos de la Residencia Premium Las Palmas en zona residencial ($1100/mes), equipada con piscina privada temperada, quincho techado y amplios ambientes familiares.';
  }

  if (q.includes('departamento') && (q.includes('centro') || q.includes('centrico'))) {
    return 'En zona céntrica contamos con el Monoambiente Studio ($420/mes) amoblado con ascensor, y el Departamento Skyview ($750/mes) de 2 habitaciones con balcón panorámico y seguridad permanente.';
  }

  if (q.includes('servicio') || q.includes('ofrecen') || q.includes('hacen') || q.includes('tasacion')) {
    if (servicios && servicios.length > 0) {
      const lista = servicios.map(s => `• ${s.titulo}: ${s.descripcion}`).join('\n');
      return `PropIA ofrece los siguientes servicios inmobiliarios:\n\n${lista}`;
    }
  }

  if (q.includes('ubicacion') || q.includes('donde') || q.includes('direccion') || q.includes('horario') || q.includes('telefono') || q.includes('whatsapp')) {
    return `Ubicación y Canales de PropIA:\n• Dirección: ${config.direccion || 'Av. América y Pando, Cochabamba'}\n• Horarios: ${config.horario || 'Lunes a Viernes 08:30 - 19:30'}\n• Teléfono: ${config.telefono || '+591 4 489-0123'}`;
  }

  return `Bienvenido a ${config.sitio_nombre || 'PropIA'}. Soy su Asesor Inmobiliario de IA. Indíqueme su presupuesto, zona de interés o características deseadas para filtrar el catálogo en tiempo real.`;
}

function buildMessages(systemPrompt, history, cleanQuestion) {
  const messages = [{ role: 'system', content: systemPrompt }];

  if (Array.isArray(history) && history.length > 0) {
    const recentHistory = history
      .slice(-2)
      .map(m => ({
        role: m.sender === 'user' || m.role === 'user' ? 'user' : 'assistant',
        content: String(m.text || m.content || '').slice(0, 200)
      }))
      .filter(m => m.content.trim().length > 0);
    messages.push(...recentHistory);
  }

  messages.push({ role: 'user', content: cleanQuestion });
  return messages;
}

const OLLAMA_OPTIONS = {
  num_ctx: 1024,
  num_predict: 65,
  temperature: 0.2,
  top_p: 0.9,
};

async function warmUpOllama() {
  try {
    await getLivePropIAData();
    const res = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [{ role: 'user', content: 'ok' }],
        keep_alive: OLLAMA_KEEP_ALIVE,
        options: { num_ctx: 1024, num_predict: 1 },
        stream: false,
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (res.ok) {
      console.log(`[OK] Ollama modelo "${OLLAMA_MODEL}" pre-cargado en memoria (keep_alive: ${OLLAMA_KEEP_ALIVE})`);
    }
  } catch (err) {
    console.warn(`[WARN] No se pudo pre-cargar Ollama (${OLLAMA_MODEL}):`, err.message);
  }
}

async function prompt(req, res) {
  const question = req.body.prompt || req.body.message || req.body.pregunta;
  const history = Array.isArray(req.body.history) ? req.body.history : [];

  if (!question || typeof question !== 'string' || !question.trim() || question.length > MAX_PROMPT_LENGTH) {
    return res.status(400).json({ error: `El prompt debe ser un texto de hasta ${MAX_PROMPT_LENGTH} caracteres` });
  }

  const cleanQuestion = question.trim();
  const filters = extractFilters(cleanQuestion);
  const dbData = await getLivePropIAData();
  const systemPrompt = buildCompactSystemPrompt(dbData);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), OLLAMA_TIMEOUT_MS);

  try {
    const messages = buildMessages(systemPrompt, history, cleanQuestion);

    const ollamaResponse = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages,
        keep_alive: OLLAMA_KEEP_ALIVE,
        options: OLLAMA_OPTIONS,
        stream: false,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (ollamaResponse.ok) {
      const data = await ollamaResponse.json();
      const botReply = data?.message?.content || data?.response;
      if (typeof botReply === 'string' && botReply.trim().length > 0) {
        const cleanReply = cleanEmojis(botReply).trim();
        return res.json({
          response: cleanReply,
          reply: cleanReply,
          filters,
          source: 'ollama_gemma3',
          model: OLLAMA_MODEL
        });
      }
    }

    const fallbackText = smartFallback(cleanQuestion, dbData);
    return res.json({
      response: fallbackText,
      reply: fallbackText,
      filters,
      source: 'propia_advisor_smart_db',
      note: 'Respuesta generada con base en los datos oficiales de MySQL propia_db.'
    });
  } catch (error) {
    clearTimeout(timeout);
    const fallbackText = smartFallback(cleanQuestion, dbData);
    return res.json({
      response: fallbackText,
      reply: fallbackText,
      filters,
      source: 'propia_advisor_smart_db',
      note: 'Respuesta del Asistente PropIA desde MySQL.'
    });
  }
}

async function promptStream(req, res) {
  const question = req.body.prompt || req.body.message || req.body.pregunta;
  const history = Array.isArray(req.body.history) ? req.body.history : [];

  if (!question || typeof question !== 'string' || !question.trim() || question.length > MAX_PROMPT_LENGTH) {
    return res.status(400).json({ error: `El prompt debe ser un texto de hasta ${MAX_PROMPT_LENGTH} caracteres` });
  }

  const cleanQuestion = question.trim();
  const filters = extractFilters(cleanQuestion);
  const dbData = await getLivePropIAData();
  const systemPrompt = buildCompactSystemPrompt(dbData);

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') res.flushHeaders();

  const sendEvent = (payload) => {
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  // Enviar filtros de inmediato para que el catálogo reaccione al instante
  sendEvent({ type: 'meta', filters, source: 'ollama_gemma3', model: OLLAMA_MODEL });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), OLLAMA_TIMEOUT_MS);
  req.on('close', () => controller.abort());

  let sentTokens = 0;

  try {
    const messages = buildMessages(systemPrompt, history, cleanQuestion);

    const ollamaResponse = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages,
        keep_alive: OLLAMA_KEEP_ALIVE,
        options: OLLAMA_OPTIONS,
        stream: true,
      }),
      signal: controller.signal,
    });

    if (!ollamaResponse.ok || !ollamaResponse.body) {
      throw new Error(`Ollama status ${ollamaResponse.status}`);
    }

    const reader = ollamaResponse.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const chunk = JSON.parse(trimmed);
          const token = cleanEmojis(chunk?.message?.content || chunk?.response || '');
          if (token) {
            sentTokens++;
            sendEvent({ type: 'token', token });
          }
          if (chunk.done) {
            clearTimeout(timeout);
            sendEvent({ type: 'done', filters, source: 'ollama_gemma3', model: OLLAMA_MODEL });
            return res.end();
          }
        } catch (_) {
          // Ignorar fragmentos JSON incompletos
        }
      }
    }

    clearTimeout(timeout);
    if (sentTokens === 0) {
      const fallbackText = smartFallback(cleanQuestion, dbData);
      sendEvent({ type: 'token', token: fallbackText });
      sendEvent({ type: 'done', filters, source: 'propia_advisor_smart_db' });
    } else {
      sendEvent({ type: 'done', filters, source: 'ollama_gemma3', model: OLLAMA_MODEL });
    }
    return res.end();
  } catch (error) {
    clearTimeout(timeout);
    if (res.writableEnded) return;
    if (sentTokens === 0) {
      const fallbackText = smartFallback(cleanQuestion, dbData);
      sendEvent({ type: 'token', token: fallbackText });
      sendEvent({ type: 'done', filters, source: 'propia_advisor_smart_db' });
    } else {
      sendEvent({ type: 'done', filters, source: 'ollama_gemma3' });
    }
    return res.end();
  }
}

async function status(req, res) {
  let ollamaOk = false;
  let ollamaModels = [];
  try {
    const r = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(3000) });
    if (r.ok) {
      const d = await r.json();
      ollamaOk = true;
      ollamaModels = (d.models || []).map(m => m.name);
    }
  } catch (_) {
    ollamaOk = false;
  }

  const dbData = await getLivePropIAData();

  return res.json({
    status: 'online',
    ollama: {
      connected: ollamaOk,
      targetModel: OLLAMA_MODEL,
      availableModels: ollamaModels,
      url: OLLAMA_URL,
    },
    databaseContext: {
      serviciosCargados: dbData.servicios.length,
      propiedadesCargadas: dbData.especialidades.length,
      preciosCargados: dbData.precios.length,
      configuracionCargada: Object.keys(dbData.config).length > 0,
      timestamp: new Date(lastCacheUpdate).toISOString(),
    }
  });
}

module.exports = { prompt, promptStream, status, warmUpOllama };
