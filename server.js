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
    text_privacy_title: 'Aviso de privacidad inicial',
    text_footer_privacy: 'Los datos enviados se utilizan para responder solicitudes sobre los cursos. Antes de publicar, MEDIANEXT deberá completar este aviso con la identificación del responsable, el plazo de conservación y el canal de ejercicio de derechos.',
    text_footer_text: 'Curso Digital de Comunicación y Nuevos Medios'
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
        res.writeHead(200, {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'});
        res.end(JSON.stringify([]));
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
