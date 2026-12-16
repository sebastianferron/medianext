const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const CONTENT_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.webp': 'image/webp',
    '.json': 'application/json'
};

const settings = { whatsapp: '+5491112345678' };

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
