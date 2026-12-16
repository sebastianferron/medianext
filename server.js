const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const CONTENT_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.webp': 'image/webp',
    '.json': 'application/json'
};

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'sebastianferron:QPZwifh59GPY%rmQ@WWXa5';
const RATE_SALT = process.env.RATE_SALT || 'dev-rate-salt';

const settings = {
    whatsapp: '+5491112345678',
    text_site_title: 'MEDIANEXT',
    text_site_description: 'MEDIANEXT. Curso Digital de Comunicación y Nuevos Medios. Aprende de quienes hacen.',
    text_hero_headline: 'El futuro de la comunicación <mark>se crea.</mark>',
    text_hero_descriptor: 'Curso Digital de Comunicación<br>y Nuevos Medios',
    text_benefits_title: 'FORMACIÓN ESPECIALIZADA',
    text_courses_title: 'Nuestros <mark>cursos</mark>',
    text_courses_description: 'Aprende de quienes hacen. Descubre las próximas oportunidades de formación.',
    text_launch_title: 'PRÓXIMO INICIO<br>DE <mark>CURSOS</mark>',
    text_community_eyebrow: 'MEDIANEXT / BOLIVIA',
    text_community_title: 'Una comunidad de <mark>creadores.</mark>',
    text_community_description: 'Conectamos el conocimiento académico con la experiencia profesional. Un espacio para aprender, experimentar, producir y evolucionar.',
    text_benefit1: 'Aprende con<br>expertos de la industria',
    text_benefit2: 'Cursos prácticos<br>y aplicados',
    text_benefit3: 'Crea contenidos<br>de alto impacto',
    text_benefit4: 'Haz comunidad<br>con otros creadores',
    text_contact_title: 'Solicita más información',
    text_contact_description: 'Déjanos tus datos y un asesor educativo te contactará.',
    text_ribbon_text: 'EL FUTURO NO SE ESPERA · SE CREA · MEDIANEXT · EL FUTURO NO SE ESPERA · SE CREA · MEDIANEXT · EL FUTURO NO SE ESPERA · SE CREA · MEDIANEXT · EL FUTURO NO SE ESPERA · SE CREA · MEDIANEXT ·',
    text_faq1_question: '¿Qué es MEDIANEXT?',
    text_faq1_answer: 'Un Curso Digital de Comunicación y Nuevos Medios.',
    text_faq2_question: '¿Los cursos son online?',
    text_faq2_answer: 'Sí. Cada ficha indicará modalidad, horarios y requisitos.',
    text_faq3_question: '¿Necesito experiencia previa?',
    text_faq3_answer: 'Depende del nivel y los requisitos del curso.',
    text_faq4_question: '¿Recibiré un certificado?',
    text_faq4_answer: 'Cada curso informará sus condiciones de certificación propia, cuando corresponda.',
    text_privacy_title: 'Política de privacidad',
    text_privacy: '<p><strong>Responsable:</strong> MEDIANEXT Digital</p><p>Los datos enviados se utilizan para atender solicitudes sobre los cursos. Conservamos la información únicamente durante el tiempo necesario para gestionar tu solicitud y contactarte.</p><p>Puedes ejercer tus derechos de acceso, rectificación y cancelación enviando un mensaje a través del formulario de contacto.</p>',
    text_terms_title: 'Términos y condiciones',
    text_terms: '<p><strong>1. Aceptación de términos</strong></p><p>Al utilizar este sitio y el formulario de inscripción, aceptas los siguientes términos y condiciones.</p><p><strong>2. Uso de datos</strong></p><p>Tus datos personales se utilizan únicamente para enviarte información sobre nuestros cursos y para contactarte.</p><p><strong>3. Pagos e inscripciones</strong></p><p>Los precios están expresados en bolivianos (Bs) y pueden cambiar sin previo aviso.</p>',
    text_footer_privacy: 'Los datos enviados se utilizan para responder solicitudes sobre los cursos. Antes de publicar, MEDIANEXT deberá completar este aviso con la identificación del responsable, el plazo de conservación y el canal de ejercicio de derechos.',
    text_footer_text: 'Curso Digital de Comunicación y Nuevos Medios',
    text_hero_form_button_text: '¡Reservar curso!'
};

const server = http.createServer((req, res) => {
    let filePath = req.url === '/' ? '/index.html' : req.url;

    // Handle routes
    if (filePath === '/index.html' || filePath === '/') {
        filePath = '/index.html';
    } else if (filePath.startsWith('/assets/')) {
        // Serve assets
    } else if (filePath === '/api/settings' && req.method === 'GET') {
        res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
        res.end(JSON.stringify(settings));
        return;
    } else if (filePath === '/api/courses' && req.method === 'GET') {
        const courses = [
            {
                id: 'streaming',
                title: 'Crea tu canal de streaming',
                description: 'Domina las herramientas y estrategias para montar tu propio canal de streaming profesional desde cero.',
                category: 'STREAM',
                status: 'soon',
                duration: '40 horas',
                price: 299,
                start_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                featured: 1,
                program_by_day: `Día 1 ### Bienvenida, presentación del curso y visita a redes sociales
Día 2-3 ### Configuración de OBS Studio y equipamiento básico
Día 4-5 ### Fundamentos de streaming y narrativa en vivo
Día 6-7 ### Iluminación y sonido para streaming profesional
Día 8-9 ### Monetización y crecimiento de audiencia
Día 10 ### Proyecto final: tu primer stream completo`,
                special_guests: 'María Fernández, streamer con 5 años de experiencia; Juan Pérez, productor de contenido'
            },
            {
                id: 'tv-production',
                title: 'Producción profesional de TV',
                description: 'Aprende a producir contenido televisivo profesional con enfoque en realidad aumentada y videojuegos.',
                category: 'TV',
                status: 'active',
                duration: '50 horas',
                price: 399,
                start_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
                featured: 0,
                program_by_day: `Día 1 ### Introducción al mundo de la televisión y preproducción
Día 2-3 ### Guión y storytelling para TV
Día 4-5 ### Producción de videojuegos en streaming y TV
Día 6-7 ### Edición y postproducción
Día 8 ### Producción de reality shows y entrevistas
Día 9-10 ### Proyecto final: programa completo`,
                special_guests: 'Ana López, productora de TV con 15 años; Carlos Méndez, director de juego'
            },
            {
                id: 'digital-journalism',
                title: 'Periodismo digital',
                description: 'Herramientas de redacción, verificación de datos y cobertura multiplataforma para periodistas modernos.',
                category: 'NEWS',
                status: 'soon',
                duration: '30 horas',
                price: 199,
                start_at: null,
                featured: 0,
                program_by_day: `Día 1 ### Periodismo digital y ética informativa
Día 2-3 ### Verificación de datos y fact-checking
Día 4-5 ### Redacción para redes sociales y newsletters
Día 6-7 ### Cobertura en vivo y entrevistas
Día 8 ### Auditoría de información y herramientas de IA
Día 9-10 ### Proyecto final: investigación verificada`,
                special_guests: 'Laura Silva, periodista de datos; Roberto García, editor digital'
            },
            {
                id: 'ai-communicators',
                title: 'Inteligencia artificial para comunicadores',
                description: 'Domina las herramientas de IA más avanzadas para redacción, edición y producción de contenido.',
                category: 'AI',
                status: 'active',
                duration: '35 horas',
                price: 349,
                start_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                featured: 0,
                program_by_day: `Día 1 ### IA en redacción y periodismo
Día 2-3 ### Herramientas de IA para edición de video
Día 4-5 ### Generación de contenido con IA y copyright
Día 6-7 ### Automatización de procesos creativos
Día 8 ### Ética y futuro del trabajo creativo
Día 9-10 ### Proyecto final: tu contenido con IA`,
                special_guests: 'Dr. Elena Ríos, experta en IA y comunicación; Martín Torres, YouTuber IA'
            },
            {
                id: 'digital-content',
                title: 'Creación de contenidos',
                description: 'Narrativas digitales, estrategia de contenido y producción para redes sociales con enfoque comercial.',
                category: 'CREATOR',
                status: 'active',
                duration: '40 horas',
                price: 299,
                start_at: null,
                featured: 0,
                program_by_day: `Día 1 ### Branding personal y story telling
Día 2-3 ### Estrategia de contenido para redes sociales
Día 4-5 ### Producción de videos cortos y reels
Día 6-7 ### Growth hacking y community management
Día 8 ### Monetización de contenido y merch
Día 9-10 ### Proyecto final: tu canal completo`,
                special_guests: 'Sofía Duarte, creadora de contenido; Kevin Molina, community manager'
            },
            {
                id: 'workflow-produced',
                title: 'Producción audiovisual',
                description: 'Lenguaje audiovisual, realización y montaje de videos para cine, documentales y contenido multimedia.',
                category: 'FILM',
                status: 'active',
                duration: '45 horas',
                price: 399,
                start_at: null,
                featured: 0,
                program_by_day: `Día 1-2 ### Lenguaje audiovisual y teoría de la imagen
Día 3-4 ### Guión y storyboard
Día 5-7 ### Producción: cámara, sonido y dirección
Día 8-9 ### Edición y postproducción
Día 10 ### Proyección y distribución`,
                special_guests: 'Lucas Fernández, director documental; María Gómez, editora cinematográfica'
            },
            {
                id: 'media-business',
                title: 'Monetización de medios',
                description: 'Modelos de negocio, publicidad y estrategias para monetizar contenido con ética y efectividad.',
                category: 'BUSINESS',
                status: 'active',
                duration: '20 horas',
                price: 149,
                start_at: null,
                featured: 0,
                program_by_day: `Día 1 ### Análisis de modelos de negocio en medios
Día 2-3 ### Publicidad y patrocinios digitales
Día 4-5 ### Monetización de audiencias y suscripciones
Día 6-7 ### Derechos de autor y licensing creativo
Día 8 ### Ética en monetización y transparencia`,
                special_guests: 'Camila Rojas, gerente de marca; Diego Vargas, abogado de derechos digitales'
            }
        ];
        res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
        res.end(JSON.stringify(courses));
        return;
    } else if (filePath === '/api/leads' && req.method === 'POST') {
        res.writeHead(201, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
        res.end(JSON.stringify({ok: true}));
        return;
    } else if (filePath === '/api/admin/data' && req.method === 'GET') {
        if (req.headers.authorization !== 'Bearer ' + ADMIN_TOKEN) {
            res.writeHead(401, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
            res.end(JSON.stringify({error: 'Acceso denegado'}));
            return;
        }
        res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
        res.end(JSON.stringify({courses: [], leads: []}));
        return;
    } else if (filePath === '/api/admin/course' && req.method === 'POST') {
        if (req.headers.authorization !== 'Bearer ' + ADMIN_TOKEN) {
            res.writeHead(401, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
            res.end(JSON.stringify({error: 'Acceso denegado'}));
            return;
        }
        res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
        res.end(JSON.stringify({ok: true}));
        return;
    } else if (filePath === '/api/admin/settings' && req.method === 'GET') {
        if (req.headers.authorization !== 'Bearer ' + ADMIN_TOKEN) {
            res.writeHead(401, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
            res.end(JSON.stringify({error: 'Acceso denegado'}));
            return;
        }
        const settingsArray = Object.entries(settings).map(([key, value]) => ({key, value}));
        res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
        res.end(JSON.stringify(settingsArray));
        return;
    } else if (filePath === '/api/admin/settings' && req.method === 'POST') {
        if (req.headers.authorization !== 'Bearer ' + ADMIN_TOKEN) {
            res.writeHead(401, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
            res.end(JSON.stringify({error: 'Acceso denegado'}));
            return;
        }
        res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
        res.end(JSON.stringify({ok: true}));
        return;
    } else if (filePath.startsWith('/api/')) {
        res.writeHead(400, {'Content-Type': 'text/plain'});
        res.end('API not available in static mode');
        return;
    } else {
        filePath = filePath;
    }

    const fullPath = path.join(PUBLIC_DIR, filePath);

    fs.readFile(fullPath, (err, data) => {
        if (err) {
            res.writeHead(404, {'Content-Type': 'text/html'});
            res.end('<h1>404 - Not Found</h1>');
            return;
        }

        const ext = path.extname(fullPath) || '.html';
        res.writeHead(200, {
            'Content-Type': CONTENT_TYPES[ext] || 'text/html',
            'Access-Control-Allow-Origin': '*'
        });
        res.end(data);
    });
});

server.listen(PORT, () => {
    console.log('Server running at http://localhost:' + PORT);
});
