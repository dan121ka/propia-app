-- Esquema de Base de Datos para PropIA - Portal Inmobiliario Inteligente
CREATE DATABASE IF NOT EXISTS propia_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE propia_db;

-- 1. Tabla de Configuración General
CREATE TABLE IF NOT EXISTS configuracion (
  id INT AUTO_INCREMENT PRIMARY KEY,
  clave VARCHAR(64) NOT NULL UNIQUE,
  valor TEXT NOT NULL,
  tipo VARCHAR(32) DEFAULT 'texto',
  descripcion VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabla de Servicios Inmobiliarios
CREATE TABLE IF NOT EXISTS servicios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(128) NOT NULL,
  subtitulo VARCHAR(128) NULL,
  descripcion TEXT NOT NULL,
  icono VARCHAR(64) DEFAULT 'bi-house-check',
  imagen VARCHAR(512) NULL,
  orden INT DEFAULT 0,
  activo TINYINT(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabla de Propiedades / Especialidades
CREATE TABLE IF NOT EXISTS especialidades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(128) NOT NULL,
  categoria VARCHAR(64) NOT NULL,
  descripcion TEXT NOT NULL,
  beneficios TEXT NULL,
  precio DECIMAL(10, 2) NOT NULL,
  precio_caja DECIMAL(10, 2) NULL,
  zona VARCHAR(64) NOT NULL DEFAULT 'Centro',
  tipo VARCHAR(32) NOT NULL DEFAULT 'casa',
  habitaciones INT DEFAULT 2,
  banos INT DEFAULT 1,
  superficie INT DEFAULT 100,
  features VARCHAR(255) DEFAULT 'patio,mascotas',
  imagen VARCHAR(512) NOT NULL,
  badge VARCHAR(64) NULL,
  orden INT DEFAULT 0,
  destacado TINYINT(1) DEFAULT 0,
  disponible TINYINT(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Tabla Nosotros / Institucional
CREATE TABLE IF NOT EXISTS nosotros (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seccion VARCHAR(64) NOT NULL,
  titulo VARCHAR(128) NOT NULL,
  subtitulo VARCHAR(128) NULL,
  contenido TEXT NOT NULL,
  imagen VARCHAR(512) NULL,
  icono VARCHAR(64) DEFAULT 'bi-building',
  orden INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Tabla de Precios / Planes
CREATE TABLE IF NOT EXISTS precios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(128) NOT NULL,
  categoria VARCHAR(64) NULL,
  precio DECIMAL(10, 2) NOT NULL,
  periodo VARCHAR(64) DEFAULT 'mes',
  descripcion TEXT NULL,
  caracteristicas JSON NULL,
  destacado TINYINT(1) DEFAULT 0,
  boton_texto VARCHAR(64) DEFAULT 'Consultar Plan',
  orden INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Tabla de Galería de Fotos
CREATE TABLE IF NOT EXISTS galeria (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(128) NOT NULL,
  categoria VARCHAR(64) DEFAULT 'Instalaciones',
  imagen VARCHAR(512) NOT NULL,
  descripcion VARCHAR(255) NULL,
  orden INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Tabla de Contactos
CREATE TABLE IF NOT EXISTS contactos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(128) NOT NULL,
  email VARCHAR(128) NOT NULL,
  telefono VARCHAR(64) NULL,
  asunto VARCHAR(128) NULL,
  mensaje TEXT NOT NULL,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- DATOS INICIALES
TRUNCATE TABLE configuracion;
INSERT INTO configuracion (clave, valor, tipo, descripcion) VALUES
('sitio_nombre', 'PropIA - Portal Inmobiliario Inteligente', 'texto', 'Nombre de la plataforma'),
('hero_subtitulo', 'COCHABAMBA · BOLIVIA', 'texto', 'Subtítulo superior en Hero'),
('hero_titulo', 'Encuentra tu Inmueble Ideal con Inteligencia Artificial', 'texto', 'Título principal'),
('hero_descripcion', 'Describe lo que buscas con lenguaje natural. Nuestro agente tasador de IA analiza precios de mercado, infiere zonas estratégicas y filtra propiedades en tiempo real.', 'texto', 'Descripción principal'),
('hero_video_url', 'https://videos.pexels.com/video-files/3773486/3773486-hd_1920_1080_30fps.mp4', 'url', 'Video en bucle de arquitectura moderna'),
('hero_video_backup_url', 'https://videos.pexels.com/video-files/7578544/7578544-hd_1920_1080_30fps.mp4', 'url', 'Video alternativo en bucle'),
('hero_poster', 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1920', 'url', 'Poster de carga'),
('direccion', 'Av. América y Pando, Edificio SkyTower Piso 4, Cochabamba, Bolivia', 'texto', 'Dirección física de oficinas'),
('telefono', '+591 4 489-0123', 'texto', 'Teléfono central'),
('whatsapp', '+591 70123456', 'texto', 'WhatsApp comercial'),
('email', 'contacto@propia.bo', 'texto', 'Correo corporativo'),
('horario', 'Lunes a Viernes: 08:30 - 19:30 | Sábados: 09:00 - 14:00', 'texto', 'Horario de atención al público'),
('facebook_url', 'https://facebook.com/propia.inmobiliaria', 'url', 'Facebook'),
('instagram_url', 'https://instagram.com/propia.inmobiliaria', 'url', 'Instagram');

TRUNCATE TABLE servicios;
INSERT INTO servicios (id, titulo, subtitulo, descripcion, icono, imagen, orden, activo) VALUES
(1, 'Tasacion y Valuacion por IA', 'Precios reales de mercado', 'Algoritmos de aprendizaje que calculan el valor comercial y de alquiler por metro cuadrado segun zona y plusvalia.', 'bi-cpu', 'https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=800', 1, 1),
(2, 'Compra y Venta Inmobiliaria', 'Asesoria de principio a fin', 'Gestionamos transacciones seguras de casas, departamentos, terrenos y locales comerciales con maxima difusion.', 'bi-house-door', 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800', 2, 1),
(3, 'Alquileres Verificados', 'Garantia para ambas partes', 'Verificacion de antecedentes crediticios de inquilinos, elaboracion de contratos respaldados y gestion de depositos.', 'bi-shield-check', 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800', 3, 1),
(4, 'Recorridos Virtuales 360', 'Visitas inmersivas HD', 'Digitalizamos cada propiedad en 3D para que los interesados puedan recorrer los ambientes desde cualquier dispositivo.', 'bi-camera-video', 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800', 4, 1),
(5, 'Asesoria Legal y Notarial', 'Seguridad juridica total', 'Revision tecnica de titulos de propiedad, minutas de transferencia, gravamenes bancarios y pago de impuestos municipales.', 'bi-journal-bookmark', 'https://images.pexels.com/photos/48148/document-agreement-documents-sign-48148.jpeg?auto=compress&cs=tinysrgb&w=800', 5, 1),
(6, 'Creditos y Financiamiento', 'Convenios con entidades bancarias', 'Facilitamos el acceso a creditos de vivienda social y comercial con las tasas mas convenientes del sistema financiero.', 'bi-bank', 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800', 6, 1);

TRUNCATE TABLE especialidades;
INSERT INTO especialidades (id, nombre, categoria, descripcion, beneficios, precio, precio_caja, zona, tipo, habitaciones, banos, superficie, features, imagen, badge, orden, destacado, disponible) VALUES
(1, 'Casa Familiar Los Sauces', 'Casas', 'Acogedora vivienda unifamiliar con amplio patio cercado, arbolado y areas verdes ideales para convivir con mascotas.', 'Patio amplio, apto para perros, cochera doble, zona tranquila y segura.', 480.00, 75000.00, 'Periferica', 'casa', 3, 2, 120, 'patio,mascotas,cochera', 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop&q=80', 'Sugerencia IA', 1, 1, 1),
(2, 'Quinta La Tranquila', 'Casas', 'Chalet campestre en zona periferica con gran jardin perimetral, parrillero y entorno libre de ruido.', 'Jardin amplio para mascotas, parrillero techado, excelente iluminacion.', 500.00, 82000.00, 'Periferica', 'casa', 3, 1, 145, 'patio,mascotas,parrilla', 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&auto=format&fit=crop&q=80', 'Sugerencia IA', 2, 1, 1),
(3, 'Casa Verde Los Alamos', 'Casas', 'Vivienda economica con patio trasero espacioso, arboles frutales y perimetro cerrado para perros grandes.', 'Patio espacioso, admite mascotas, bajo costo de mantenimiento.', 450.00, 68000.00, 'Periferica', 'casa', 2, 1, 110, 'patio,mascotas,jardin', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80', 'Economico', 3, 0, 1),
(4, 'Departamento Centro Skyview', 'Departamentos', 'Piso exclusivo en pleno centro financiero, con balcon panoramico, finos acabados y seguridad permanente.', 'Ubicacion centrica estrategica, ascensor de alta velocidad, balcon con vista.', 750.00, 115000.00, 'Centro', 'departamento', 2, 2, 75, 'balcon,ascensor,seguridad', 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop&q=80', 'Zona Centro', 4, 1, 1),
(5, 'Residencia Premium Las Palmas', 'Casas', 'Residencia de lujo con piscina privada temperada, quincho techado, jardin delantero y cochera para 3 vehiculos.', 'Piscina privada, areas sociales amplias, acabados importados de lujo.', 1100.00, 240000.00, 'Residencial', 'casa', 4, 3, 280, 'piscina,patio,cochera,seguridad', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop&q=80', 'Exclusivo', 5, 1, 1),
(6, 'Monoambiente Centrico Studio', 'Departamentos', 'Apartamento funcional y moderno en torre moderna centrica, amoblado completo y proximo a universidades y avenidas.', 'Amoblado completo, gastos comunes incluidos, cercania a transporte.', 420.00, 48000.00, 'Centro', 'departamento', 1, 1, 38, 'amoblado,ascensor', 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop&q=80', 'Moderno', 6, 0, 1),
(7, 'Penthouse Torre Platinum', 'Departamentos', 'Penthouse duplex en zona residencial norte con terraza privada, jacuzzi, parrillero y vista 360 a la cordillera.', 'Terraza privada, jacuzzi climatizado, 2 garajes subterraneos.', 1350.00, 290000.00, 'Residencial', 'departamento', 3, 3, 190, 'terraza,jacuzzi,ascensor,seguridad', 'https://images.unsplash.com/photo-1567496898669-ee935f5f647a?w=800&auto=format&fit=crop&q=80', 'Penthouse', 7, 1, 1),
(8, 'Casa Moderna El Prado', 'Casas', 'Casa contemporanea en zona periferica este con patio delantero y trasero, apta para mascotas y porton automatico.', 'Patio frontal y posterior, apto para perros, porton electrico.', 490.00, 78000.00, 'Periferica', 'casa', 3, 2, 135, 'patio,mascotas,cochera', 'https://images.unsplash.com/photo-1576941089067-2de3c901e126?w=800&auto=format&fit=crop&q=80', 'Sugerencia IA', 8, 0, 1);

TRUNCATE TABLE nosotros;
INSERT INTO nosotros (id, seccion, titulo, subtitulo, contenido, imagen, icono, orden) VALUES
(1, 'historia', 'Nuestra Historia y Trayectoria', 'Pioneros en Tecnologia Inmobiliaria', 'PropIA nacio con el proposito de transformar el mercado inmobiliario tradicional a traves de algoritmos de inteligencia artificial, facilitando que compradores, inquilinos y propietarios se conecten de manera rapida, transparente y segura en toda Bolivia.', 'https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg?auto=compress&cs=tinysrgb&w=800', 'bi-hourglass-split', 1),
(2, 'mision', 'Mision y Vision Corporativa', 'Valores que impulsan cada transaccion', 'Nuestra mision es democratizar el acceso a valoraciones justas y transparentes, reduciendo en un 70% los tiempos de busqueda y tramitacion mediante asistentes cognitivos y verificacion documental.', 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=800', 'bi-compass', 2),
(3, 'tecnologia', 'Motor de Inteligencia Artificial', 'Tasacion predictiva y matching semantico', 'Nuestro modelo de IA analiza en tiempo real factores como precios historicos, costos de construccion, distancia a centros urbanos y comodidades para sugerir las propiedades mas convenientes segun el presupuesto de cada usuario.', 'https://images.pexels.com/photos/373543/pexels-photo-373543.jpeg?auto=compress&cs=tinysrgb&w=800', 'bi-cpu', 3),
(4, 'oficinas', 'Nuestras Instalaciones en Cochabamba', 'Atencion personalizada de peritos certificados', 'Contamos con salas de reuniones equipadas con pantallas interactivas, espacios de asesoria juridica y tecnologia para firma electronica segura.', 'https://images.pexels.com/photos/1181406/pexels-photo-1181406.jpeg?auto=compress&cs=tinysrgb&w=800', 'bi-building-check', 4);

TRUNCATE TABLE precios;
INSERT INTO precios (id, titulo, categoria, precio, periodo, descripcion, caracteristicas, destacado, boton_texto, orden) VALUES
(1, 'Plan Propietario Directo', 'Propietarios', 0.00, 'publicacion', 'Ideal para personas que desean publicar su primera propiedad sin costo de entrada.', '["Publicacion activa durante 30 dias", "Hasta 10 fotografias de alta definicion", "Formulario directo de contacto", "Soporte tecnico via correo"]', 0, 'Publicar Gratis', 1),
(2, 'Plan Tasacion & Destaque', 'Recomendado', 120.00, 'inmueble', 'Para propietarios que buscan vender o alquilar rapido con respaldo de tasacion inteligente.', '["Tasacion automatizada con reporte PDF", "Posicionamiento destacado en catalogo", "Sugerencia prioritaria por el agente de IA", "Hasta 25 fotografias y video recorrido", "Soporte comercial prioritario"]', 1, 'Contratar Destaque', 2),
(3, 'Plan Agente Inmobiliario', 'Profesionales', 280.00, 'mes', 'Disenado para agentes independientes que manejan una cartera activa de propiedades.', '["Publicacion ilimitada de inmuebles", "Panel de gestion de prospectos y leads", "Badge de Agente Verificado", "Notificaciones de interesados por WhatsApp", "Estadisticas de visualizaciones"]', 0, 'Suscripcion Agente', 3),
(4, 'Plan Desarrollador & Constructora', 'Corporativo', 650.00, 'mes', 'Para empresas constructoras y proyectos de condominios o edificios en preventa.', '["Proyectos completos y unidades tipo", "Integracion de recorridos virtuales 360", "Campanas de difusion asistidas por IA", "Asesor legal y tributario asignado", "Soporte 24/7 y reportes de conversion"]', 0, 'Contactar Corporativo', 4);

TRUNCATE TABLE galeria;
INSERT INTO galeria (id, titulo, categoria, imagen, descripcion, orden) VALUES
(1, 'Edificio SkyTower - Sede Central', 'Oficinas', 'https://images.pexels.com/photos/323705/pexels-photo-323705.jpeg?auto=compress&cs=tinysrgb&w=800', 'Sede principal de operaciones y centro de tasacion en Cochabamba.', 1),
(2, 'Sala de Firmas y Asesoria Legal', 'Instalaciones', 'https://images.pexels.com/photos/3184325/pexels-photo-3184325.jpeg?auto=compress&cs=tinysrgb&w=800', 'Ambiente reservado para firma de contratos y asesoramiento legal.', 2),
(3, 'Condominio Modelo Residencial', 'Proyectos', 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800', 'Interiores con acabados de primera calidad promovidos en el portal.', 3),
(4, 'Entrega de Llaves y Transacciones', 'Experiencias', 'https://images.pexels.com/photos/7415057/pexels-photo-7415057.jpeg?auto=compress&cs=tinysrgb&w=800', 'Cientos de familias han concretado la adquisicion de su nuevo hogar con PropIA.', 4),
(5, 'Espacio de Coworking para Agentes', 'Instalaciones', 'https://images.pexels.com/photos/3182781/pexels-photo-3182781.jpeg?auto=compress&cs=tinysrgb&w=800', 'Puestos de trabajo colaborativo para peritos y brokers inmobiliarios.', 5),
(6, 'Arquitectura Sostenible', 'Proyectos', 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=800', 'Inmuebles con certificacion de eficiencia energetica y diseno bioclimatico.', 6);

TRUNCATE TABLE contactos;
INSERT INTO contactos (id, nombre, email, telefono, asunto, mensaje, fecha_creacion) VALUES
(1, 'Patricia Morales', 'patricia.morales@gmail.com', '+591 79876543', 'Consulta sobre Casa Los Sauces', 'Hola, me interesa conocer la disponibilidad para coordinar una visita a la casa de zona periferica con patio.', NOW());
