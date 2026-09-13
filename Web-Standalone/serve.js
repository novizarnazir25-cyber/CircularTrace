const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
let activePort = PORT;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function getLanIp() {
  const interfaces = os.networkInterfaces();
  const wifiMatches = [];
  const otherMatches = [];

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        const lowerName = name.toLowerCase();
        if (lowerName.includes('wi-fi') || lowerName.includes('wlan') || lowerName.includes('wireless')) {
          wifiMatches.push(iface.address);
        } else {
          otherMatches.push(iface.address);
        }
      }
    }
  }

  if (wifiMatches.length > 0) return wifiMatches[0];
  if (otherMatches.length > 0) return otherMatches[0];
  return '127.0.0.1';
}

const server = http.createServer((req, res) => {
  let reqPath = decodeURIComponent(req.url.split('?')[0]);

  // 1. API: Network info for client-side QR generation
  if (reqPath === '/api/network-info') {
    const lanIp = getLanIp();
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    });
    res.end(JSON.stringify({
      lanIp,
      port: activePort,
      lanUrl: `http://${lanIp}:${activePort}`,
      localUrl: `http://localhost:${activePort}`
    }));
    return;
  }

  // 2. Mobile QR Scanner Redirects (e.g. /cup/..., /trace/..., /export/...)
  if (reqPath.startsWith('/cup/') || reqPath.startsWith('/trace/') || reqPath.startsWith('/export/')) {
    res.writeHead(302, {
      'Location': `/#${reqPath.substring(1)}`,
      'Cache-Control': 'no-cache'
    });
    res.end();
    return;
  }

  if (reqPath === '/' || reqPath === '') {
    reqPath = '/index.html';
  }

  const filePath = path.join(ROOT_DIR, reqPath);

  // Security: prevent directory traversal
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // SPA Fallback: if not an asset with an extension, serve index.html
      const ext = path.extname(filePath);
      if (!ext || ext === '') {
        const indexPath = path.join(ROOT_DIR, 'index.html');
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        });
        fs.createReadStream(indexPath).pipe(res);
        return;
      }

      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found: ' + reqPath);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    });

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

function startServer(port) {
  server.listen(port, '0.0.0.0', () => {
    activePort = port;
    const lanIp = getLanIp();
    console.log(`=======================================================`);
    console.log(`  CircularTrace Web-Standalone Server Active!`);
    console.log(`  > Localhost:   http://localhost:${port}/`);
    console.log(`  > Mobile LAN:  http://${lanIp}:${port}/`);
    console.log(`  > Network API: http://${lanIp}:${port}/api/network-info`);
    console.log(`=======================================================`);
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is in use, trying port ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('Server error:', err);
    }
  });
}

startServer(PORT);
