import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface ConfiguracionResponse {
  list: Array<{ clave: string; valor: string; tipo: string; descripcion: string }>;
  map: Record<string, string>;
}

export interface Servicio {
  id: number;
  titulo: string;
  subtitulo?: string;
  descripcion: string;
  icono?: string;
  imagen?: string;
  orden: number;
  activo: number;
}

export interface Propiedad {
  id: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  beneficios?: string;
  precio: number;
  precio_caja?: number;
  zona: string;
  tipo: string;
  habitaciones: number;
  banos: number;
  superficie: number;
  features: string;
  imagen: string;
  badge?: string;
  orden: number;
  destacado: number;
  disponible: number;
}

export interface NosotrosItem {
  id: number;
  seccion: string;
  titulo: string;
  subtitulo?: string;
  contenido: string;
  imagen?: string;
  icono?: string;
  orden: number;
}

export interface PrecioPlan {
  id: number;
  titulo: string;
  categoria?: string;
  precio: number;
  periodo?: string;
  descripcion?: string;
  caracteristicas: string[];
  destacado: number;
  boton_texto?: string;
  orden: number;
}

export interface GaleriaItem {
  id: number;
  titulo: string;
  categoria: string;
  imagen: string;
  descripcion?: string;
  orden: number;
}

export interface ContactoPayload {
  nombre: string;
  email: string;
  telefono?: string;
  asunto?: string;
  mensaje: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000/api';

  getConfiguracion(): Observable<ConfiguracionResponse> {
    return this.http.get<ConfiguracionResponse>(`${this.baseUrl}/configuracion`).pipe(
      catchError(() => of({
        list: [],
        map: {
          sitio_nombre: 'PropIA - Portal Inmobiliario Inteligente',
          hero_titulo: 'Encuentra tu Inmueble Ideal con Inteligencia Artificial',
          hero_subtitulo: 'COCHABAMBA · BOLIVIA',
          hero_descripcion: 'Describe lo que buscas con lenguaje natural. Nuestro agente de IA analiza precios y filtra las mejores opciones en tiempo real.',
          hero_video_url: 'https://videos.pexels.com/video-files/3773486/3773486-hd_1920_1080_30fps.mp4',
          hero_video_backup_url: 'https://videos.pexels.com/video-files/7578544/7578544-hd_1920_1080_30fps.mp4',
          direccion: 'Av. América y Pando, Edificio SkyTower Piso 4, Cochabamba, Bolivia',
          telefono: '+591 4 489-0123',
          whatsapp: '+591 70123456',
          email: 'contacto@propia.bo',
          horario: 'Lunes a Viernes: 08:30 - 19:30 | Sábados: 09:00 - 14:00'
        }
      }))
    );
  }

  getServicios(): Observable<Servicio[]> {
    return this.http.get<Servicio[]>(`${this.baseUrl}/servicios`).pipe(
      catchError(() => of([
        { id: 1, titulo: 'Tasacion y Valuacion por IA', subtitulo: 'Precios reales de mercado', descripcion: 'Algoritmos que calculan el valor comercial y de alquiler por metro cuadrado segun zona.', icono: 'bi-cpu', imagen: 'https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=800', orden: 1, activo: 1 },
        { id: 2, titulo: 'Compra y Venta Inmobiliaria', subtitulo: 'Asesoria integral', descripcion: 'Gestionamos transacciones seguras de casas, departamentos y terrenos con maxima difusion.', icono: 'bi-house-door', imagen: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800', orden: 2, activo: 1 },
        { id: 3, titulo: 'Alquileres Verificados', subtitulo: 'Garantia total', descripcion: 'Verificacion crediticia de inquilinos, elaboracion de contratos y gestion de depositos.', icono: 'bi-shield-check', imagen: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800', orden: 3, activo: 1 },
        { id: 4, titulo: 'Recorridos Virtuales 360', subtitulo: 'Tours inmersivos', descripcion: 'Digitalizacion 3D de cada inmueble para visitas virtuales completas desde cualquier dispositivo.', icono: 'bi-camera-video', imagen: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800', orden: 4, activo: 1 },
        { id: 5, titulo: 'Asesoria Legal y Notarial', subtitulo: 'Seguridad juridica', descripcion: 'Revision de titulos de propiedad, minutas de transferencia, gravamenes e impuestos.', icono: 'bi-journal-bookmark', imagen: 'https://images.pexels.com/photos/48148/document-agreement-documents-sign-48148.jpeg?auto=compress&cs=tinysrgb&w=800', orden: 5, activo: 1 },
        { id: 6, titulo: 'Creditos y Financiamiento', subtitulo: 'Convenios bancarios', descripcion: 'Asistencia para acceder a creditos de vivienda con tasas preferenciales del sistema financiero.', icono: 'bi-bank', imagen: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800', orden: 6, activo: 1 }
      ]))
    );
  }

  getPropiedades(categoria?: string): Observable<Propiedad[]> {
    const url = categoria && categoria !== 'Todas'
      ? `${this.baseUrl}/especialidades?categoria=${encodeURIComponent(categoria)}`
      : `${this.baseUrl}/especialidades`;
    return this.http.get<Propiedad[]>(url).pipe(
      catchError(() => of([
        { id: 1, nombre: 'Casa Familiar Los Sauces', categoria: 'Casas', descripcion: 'Acogedora casa con amplio patio cercado, arbolado y areas verdes para mascotas.', beneficios: 'Patio amplio, apto para perros, cochera doble.', precio: 480, zona: 'Periférica', tipo: 'casa', habitaciones: 3, banos: 2, superficie: 120, features: 'patio,mascotas,cochera', imagen: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop&q=80', badge: 'Sugerencia IA', orden: 1, destacado: 1, disponible: 1 },
        { id: 2, nombre: 'Quinta La Tranquila', categoria: 'Casas', descripcion: 'Chalet campestre con gran jardin perimetral, parrillero y entorno libre de ruido.', beneficios: 'Jardin amplio para mascotas, parrillero techado.', precio: 500, zona: 'Periférica', tipo: 'casa', habitaciones: 3, banos: 1, superficie: 145, features: 'patio,mascotas,parrilla', imagen: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&auto=format&fit=crop&q=80', badge: 'Sugerencia IA', orden: 2, destacado: 1, disponible: 1 },
        { id: 3, nombre: 'Casa Verde Los Álamos', categoria: 'Casas', descripcion: 'Vivienda economica con patio trasero espacioso y arboles para perros grandes.', beneficios: 'Patio espacioso, admite mascotas.', precio: 450, zona: 'Periférica', tipo: 'casa', habitaciones: 2, banos: 1, superficie: 110, features: 'patio,mascotas,jardin', imagen: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80', badge: 'Económico', orden: 3, destacado: 0, disponible: 1 },
        { id: 4, nombre: 'Departamento Centro Skyview', categoria: 'Departamentos', descripcion: 'Piso exclusivo en pleno centro financiero con balcon panoramico y finos acabados.', beneficios: 'Ubicacion centrica, ascensor de alta velocidad.', precio: 750, zona: 'Centro', tipo: 'departamento', habitaciones: 2, banos: 2, superficie: 75, features: 'balcon,ascensor,seguridad', imagen: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop&q=80', badge: 'Zona Centro', orden: 4, destacado: 1, disponible: 1 },
        { id: 5, nombre: 'Residencia Premium Las Palmas', categoria: 'Casas', descripcion: 'Residencia de lujo con piscina privada temperada, quincho y cochera para 3 vehiculos.', beneficios: 'Piscina privada, areas sociales amplias.', precio: 1100, zona: 'Residencial', tipo: 'casa', habitaciones: 4, banos: 3, superficie: 280, features: 'piscina,patio,cochera,seguridad', imagen: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop&q=80', badge: 'Exclusivo', orden: 5, destacado: 1, disponible: 1 },
        { id: 6, nombre: 'Monoambiente Céntrico Studio', categoria: 'Departamentos', descripcion: 'Apartamento funcional y moderno en torre centrica, amoblado proximo a avenidas.', beneficios: 'Amoblado completo, gastos comunes incluidos.', precio: 420, zona: 'Centro', tipo: 'departamento', habitaciones: 1, banos: 1, superficie: 38, features: 'amoblado,ascensor', imagen: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop&q=80', badge: 'Moderno', orden: 6, destacado: 0, disponible: 1 }
      ]))
    );
  }

  getNosotros(): Observable<NosotrosItem[]> {
    return this.http.get<NosotrosItem[]>(`${this.baseUrl}/nosotros`).pipe(
      catchError(() => of([
        { id: 1, seccion: 'historia', titulo: 'Nuestra Historia y Trayectoria', subtitulo: 'Pioneros en Tecnologia Inmobiliaria', contenido: 'PropIA nacio con el proposito de transformar el mercado inmobiliario tradicional a traves de algoritmos de inteligencia artificial.', icono: 'bi-hourglass-split', orden: 1 },
        { id: 2, seccion: 'mision', titulo: 'Mision y Vision Corporativa', subtitulo: 'Valores que impulsan cada transaccion', contenido: 'Nuestra mision es democratizar el acceso a valoraciones justas y transparentes, reduciendo tiempos de busqueda.', icono: 'bi-compass', orden: 2 },
        { id: 3, seccion: 'tecnologia', titulo: 'Motor de Inteligencia Artificial', subtitulo: 'Tasacion predictiva y matching semantico', contenido: 'Analizamos precios historicos, costos de construccion y plusvalia para sugerir las propiedades mas convenientes.', icono: 'bi-cpu', orden: 3 },
        { id: 4, seccion: 'oficinas', titulo: 'Nuestras Instalaciones en Cochabamba', subtitulo: 'Atencion personalizada de peritos certificados', contenido: 'Salas de reuniones equipadas con tecnologia para firma electronica y asesoria juridica personalizada.', icono: 'bi-building-check', orden: 4 }
      ]))
    );
  }

  getPrecios(): Observable<PrecioPlan[]> {
    return this.http.get<PrecioPlan[]>(`${this.baseUrl}/precios`).pipe(
      catchError(() => of([
        { id: 1, titulo: 'Plan Propietario Directo', categoria: 'Propietarios', precio: 0, periodo: 'publicacion', descripcion: 'Ideal para personas que desean publicar su primera propiedad sin costo.', caracteristicas: ['Publicacion activa durante 30 dias', 'Hasta 10 fotografias HD', 'Formulario directo de contacto'], destacado: 0, boton_texto: 'Publicar Gratis', orden: 1 },
        { id: 2, titulo: 'Plan Tasacion & Destaque', categoria: 'Recomendado', precio: 120, periodo: 'inmueble', descripcion: 'Para propietarios que buscan vender o alquilar rapido con respaldo de IA.', caracteristicas: ['Tasacion automatizada con reporte PDF', 'Posicionamiento destacado en catalogo', 'Sugerencia prioritaria por el agente de IA', 'Hasta 25 fotos y video'], destacado: 1, boton_texto: 'Contratar Destaque', orden: 2 },
        { id: 3, titulo: 'Plan Agente Inmobiliario', categoria: 'Profesionales', precio: 280, periodo: 'mes', descripcion: 'Para agentes independientes que manejan una cartera activa de propiedades.', caracteristicas: ['Publicacion ilimitada de inmuebles', 'Panel de gestion de prospectos', 'Badge de Agente Verificado', 'Notificaciones por WhatsApp'], destacado: 0, boton_texto: 'Suscripcion Agente', orden: 3 },
        { id: 4, titulo: 'Plan Desarrollador & Constructora', categoria: 'Corporativo', precio: 650, periodo: 'mes', descripcion: 'Para constructoras con proyectos de condominios o edificios en preventa.', caracteristicas: ['Proyectos completos y unidades tipo', 'Recorridos virtuales 360', 'Asesor legal y tributario asignado', 'Soporte 24/7'], destacado: 0, boton_texto: 'Contactar Corporativo', orden: 4 }
      ]))
    );
  }

  getGaleria(): Observable<GaleriaItem[]> {
    return this.http.get<GaleriaItem[]>(`${this.baseUrl}/galeria`).pipe(
      catchError(() => of([
        { id: 1, titulo: 'Edificio SkyTower - Sede Central', categoria: 'Oficinas', imagen: 'https://images.pexels.com/photos/323705/pexels-photo-323705.jpeg?auto=compress&cs=tinysrgb&w=800', descripcion: 'Sede principal de operaciones en Cochabamba.', orden: 1 },
        { id: 2, titulo: 'Sala de Firmas y Asesoria Legal', categoria: 'Instalaciones', imagen: 'https://images.pexels.com/photos/3184325/pexels-photo-3184325.jpeg?auto=compress&cs=tinysrgb&w=800', descripcion: 'Ambiente reservado para firma de contratos.', orden: 2 },
        { id: 3, titulo: 'Condominio Modelo Residencial', categoria: 'Proyectos', imagen: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800', descripcion: 'Interiores con acabados de primera calidad.', orden: 3 },
        { id: 4, titulo: 'Entrega de Llaves y Transacciones', categoria: 'Experiencias', imagen: 'https://images.pexels.com/photos/7415057/pexels-photo-7415057.jpeg?auto=compress&cs=tinysrgb&w=800', descripcion: 'Transacciones exitosas y clientes satisfechos.', orden: 4 }
      ]))
    );
  }

  sendContacto(payload: ContactoPayload): Observable<any> {
    return this.http.post(`${this.baseUrl}/contactos`, payload).pipe(
      catchError((err) => {
        return of({
          message: 'Mensaje registrado localmente (modo offline).',
          data: payload
        });
      })
    );
  }

  private buildLocalChatbotFallback(promptText: string): { response: string; reply: string; filters: any; source: string } {
    const p = promptText.toLowerCase();
    let resp = 'Bienvenido a PropIA. Soy su Asesor Inmobiliario de IA. ¿En qué podemos asistirle?';
    let filters: any = {};
    if (p.includes('todo') || p.includes('limpiar') || p.includes('reset')) {
      resp = 'Se han restablecido los filtros y ahora visualiza el catálogo completo de propiedades disponibles.';
      filters = {};
    } else if (p.includes('500') && (p.includes('perro') || p.includes('mascota'))) {
      resp = 'Para un presupuesto de $500 con mascotas, la zona céntrica está sobrevalorada (promedio superior a $700). Le sugerimos nuestras opciones periféricas que cuentan con patio amplio y áreas verdes.';
      filters = { maxPrice: 500, features: ['patio', 'mascotas'] };
    } else if (p.includes('piscina') || p.includes('pileta')) {
      resp = 'Disponemos de la Residencia Premium Las Palmas ($1100/mes) con piscina privada temperada en zona residencial.';
      filters = { features: ['piscina'] };
    } else if ((p.includes('departamento') || p.includes('depto')) && p.includes('centro')) {
      resp = 'En zona céntrica contamos con el Monoambiente Céntrico Studio ($420/mes) y el Departamento Centro Skyview ($750/mes) con balcón panorámico y seguridad.';
      filters = { type: 'departamento', zone: 'Centro' };
    }
    return { response: resp, reply: resp, filters, source: 'local_fallback' };
  }

  sendChatbot(promptText: string, history: any[] = []): Observable<any> {
    return this.http.post(`${this.baseUrl}/chatbot`, { prompt: promptText, history }).pipe(
      catchError(() => of(this.buildLocalChatbotFallback(promptText)))
    );
  }

  sendChatbotStream(promptText: string, history: any[] = []): Observable<{ type: 'meta' | 'token' | 'done'; token?: string; filters?: any; source?: string }> {
    return new Observable((subscriber) => {
      const controller = new AbortController();

      (async () => {
        try {
          const response = await fetch(`${this.baseUrl}/chatbot/stream`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: promptText, history }),
            signal: controller.signal
          });

          if (!response.ok || !response.body) {
            throw new Error(`HTTP ${response.status}`);
          }

          const reader = response.body.getReader();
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
              if (!trimmed.startsWith('data:')) continue;
              const jsonStr = trimmed.slice(5).trim();
              if (!jsonStr) continue;
              try {
                const evt = JSON.parse(jsonStr);
                subscriber.next(evt);
                if (evt.type === 'done') {
                  subscriber.complete();
                  return;
                }
              } catch (_) {
                // Ignorar líneas incompletas
              }
            }
          }

          subscriber.complete();
        } catch (err: any) {
          if (err?.name === 'AbortError') {
            subscriber.complete();
            return;
          }
          const fb = this.buildLocalChatbotFallback(promptText);
          subscriber.next({ type: 'meta', filters: fb.filters, source: fb.source });
          subscriber.next({ type: 'token', token: fb.response });
          subscriber.next({ type: 'done', filters: fb.filters, source: fb.source });
          subscriber.complete();
        }
      })();

      return () => controller.abort();
    });
  }
}
