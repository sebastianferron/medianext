CREATE TABLE IF NOT EXISTS courses(id TEXT PRIMARY KEY,title TEXT NOT NULL,description TEXT NOT NULL,category TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'hidden',duration TEXT NOT NULL DEFAULT '',price REAL NOT NULL DEFAULT 0,start_at TEXT,featured INTEGER NOT NULL DEFAULT 0,program_by_day TEXT DEFAULT '',special_guests TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS leads(id TEXT PRIMARY KEY,name TEXT NOT NULL,country TEXT NOT NULL,city TEXT NOT NULL,age INTEGER NOT NULL,phone TEXT NOT NULL,email TEXT,course TEXT NOT NULL,ip_hash TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'new',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS leads_rate ON leads(ip_hash, created_at);
INSERT OR IGNORE INTO courses (id,title,description,category,status,duration,price,start_at,featured,program_by_day,special_guests) VALUES
('stream','Crea tu propio canal de streaming','Desde la idea hasta tu primera transmisión profesional.','STREAM','soon','6 horas',149,NULL,1,'Día 1 ### Bienvenida y presentación del curso
Día 2-3 ### Configuración de OBS Studio y equipamiento básico
Día 4-5 ### Fundamentos de streaming y narrativa en vivo
Día 6-7 ### Iluminación y sonido para streaming profesional
Día 8-9 ### Monetización y crecimiento de audiencia
Día 10 ### Proyecto final: tu primer stream completo','María Fernández, streamer con 5 años de experiencia; Juan Pérez, productor de contenido'),
('tv','Producción profesional de televisión','Producción, realización y narrativa para televisión y nuevos medios.','TV','soon','8 horas',149,NULL,0,'Día 1-2 ### Introducción al mundo de la televisión
Día 3-4 ### Guión y storytelling para TV
Día 5-7 ### Producción de videojuegos en streaming y TV
Día 8-9 ### Edición y postproducción
Día 10 ### Proyecto final: programa completo','Ana López, productora de TV con 15 años; Carlos Méndez, director de juego'),
('news','Periodismo digital','Redacción, entrevistas, verificación y cobertura multiplataforma.','NEWS','soon','6 horas',149,NULL,0,'Día 1 ### Periodismo digital y ética informativa
Día 2-3 ### Verificación de datos y fact-checking
Día 4-5 ### Redacción para redes sociales y newsletters
Día 6-7 ### Cobertura en vivo y entrevistas
Día 8 ### Auditoría de información y herramientas de IA
Día 9-10 ### Proyecto final: investigación verificada','Laura Silva, periodista de datos; Roberto García, editor digital'),
('ai','Inteligencia artificial para comunicadores','Herramientas de inteligencia artificial aplicadas a comunicación y medios.','AI','active','6 horas',149,NULL,0,'Día 1-2 ### IA en redacción y periodismo
Día 3-4 ### Herramientas de IA para edición de video
Día 5-6 ### Generación de contenido con IA y copyright
Día 7-8 ### Automatización de procesos creativos
Día 9-10 ### Ética y futuro del trabajo creativo','Dr. Elena Ríos, experta en IA y comunicación; Martín Torres, YouTuber IA'),
('creator','Creación de contenidos','Narrativas digitales y producción para redes sociales con enfoque comercial.','CREATOR','active','40 horas',299,NULL,0,'Día 1 ### Branding personal y story telling
Día 2-3 ### Estrategia de contenido para redes sociales
Día 4-5 ### Producción de videos cortos y reels
Día 6-7 ### Growth hacking y community management
Día 8 ### Monetización de contenido y merch
Día 9-10 ### Proyecto final: tu canal completo','Sofía Duarte, creadora de contenido; Kevin Molina, community manager'),
('film','Producción audiovisual','Lenguaje audiovisual, realización y montaje de videos para cine y documentales.','FILM','active','45 horas',399,NULL,0,'Día 1-2 ### Lenguaje audiovisual y teoría de la imagen
Día 3-4 ### Guión y storyboard
Día 5-7 ### Producción: cámara, sonido y dirección
Día 8-9 ### Edición y postproducción
Día 10 ### Proyección y distribución','Lucas Fernández, director documental; María Gómez, editora cinematográfica'),
('business','Monetización de medios','Modelos de negocio, publicidad y estrategias para monetizar contenido.','BUSINESS','active','20 horas',149,NULL,0,'Día 1-2 ### Análisis de modelos de negocio en medios
Día 3-4 ### Publicidad y patrocinios digitales
Día 5-6 ### Monetización de audiencias y suscripciones
Día 7-8 ### Derechos de autor y licensing creativo
Día 9 ### Ética en monetización y transparencia','Camila Rojas, gerente de marca; Diego Vargas, abogado de derechos digitales');
('creator','Creación de contenidos','Narrativas digitales y producción para redes sociales.','CREATOR','hidden','6 horas',149,NULL,0,'Día 1 ### Branding personal y story telling
Día 2-3 ### Estrategia de contenido para redes sociales
Día 4-5 ### Producción de videos cortos y reels
Día 6-7 ### Growth hacking y community management
Día 8 ### Monetización de contenido y merch
Día 9-10 ### Proyecto final: tu canal completo','Sofía Duarte, creadora de contenido; Kevin Molina, community manager'),
('film','Producción audiovisual','Lenguaje audiovisual y realización.','FILM','hidden','6 horas',149,NULL,0,'Día 1-2 ### Lenguaje audiovisual y teoría de la imagen
Día 3-4 ### Guión y storyboard
Día 5-7 ### Producción: cámara, sonido y dirección
Día 8-9 ### Edición y postproducción
Día 10 ### Proyección y distribución','Lucas Fernández, director documental; María Gómez, editora cinematográfica'),
('business','Monetización de medios','Modelos de negocio y publicidad.','BUSINESS','hidden','4 horas',149,NULL,0,'Día 1-2 ### Análisis de modelos de negocio en medios
Día 3-4 ### Publicidad y patrocinios digitales
Día 5-6 ### Monetización de audiencias y suscripciones
Día 7-8 ### Derechos de autor y licensing creativo
Día 9 ### Ética en monetización y transparencia','Camila Rojas, gerente de marca; Diego Vargas, abogado de derechos digitales'),
('tech','Crea un portal de noticias','Tecnología aplicada a medios.','TECH','hidden','8 horas',249,NULL,0,NULL,NULL);
INSERT OR IGNORE INTO settings(key, value) VALUES('whatsapp', '+5491112345678');
INSERT OR IGNORE INTO settings(key, value) VALUES('text_terms_title', 'Términos y condiciones');
INSERT OR IGNORE INTO settings(key, value) VALUES('text_terms', '<p><strong>1. Aceptación de términos</strong></p><p>Al utilizar este sitio y el formulario de inscripción, aceptas los siguientes términos y condiciones.</p><p><strong>2. Uso de datos</strong></p><p>Tus datos personales se utilizan únicamente para enviarte información sobre nuestros cursos y para contactarte.</p><p><strong>3. Pagos e inscripciones</strong></p><p>Los precios están expresados en bolivianos (Bs) y pueden cambiar sin previo aviso.</p>');
INSERT OR IGNORE INTO settings(key, value) VALUES('text_privacy_title', 'Política de privacidad');
INSERT OR IGNORE INTO settings(key, value) VALUES('text_privacy', '<p><strong>Responsable:</strong> MEDIANEXT Digital</p><p>Los datos enviados se utilizan para atender solicitudes sobre los cursos. Conservamos la información únicamente durante el tiempo necesario para gestionar tu solicitud y contactarte.</p><p>Puedes ejercer tus derechos de acceso, rectificación y cancelación enviando un mensaje a través del formulario de contacto.</p>');
INSERT OR IGNORE INTO settings(key, value) VALUES('text_hero_form_button_text', '¡Reservar curso!');
