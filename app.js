// Harici bağımlılık kullanmadan Node.js'in yerleşik http modülüyle basit bir API.
const http = require('node:http');

const PORT = Number(process.env.PORT) || 3000;
const APP_VERSION = '1.0.0';

// Endpoint -> yanıt eşlemesi; yeni endpoint eklemek için sadece buraya satır eklenir.
const routes = {
  '/': () => ({
    status: 200,
    body: { message: 'Jenkins CI/CD Pipeline Basarili!', version: APP_VERSION },
  }),
  '/health': () => ({
    status: 200,
    body: { status: 'UP' },
  }),
};

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function requestHandler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  }

  const { pathname } = new URL(req.url, 'http://localhost');
  const route = routes[pathname];

  if (!route) {
    return sendJson(res, 404, { error: 'Not Found' });
  }

  const { status, body } = route();
  return sendJson(res, status, body);
}

function createServer() {
  return http.createServer(requestHandler);
}

// Dosya doğrudan çalıştırıldığında sunucuyu başlatır; testlerde import edildiğinde başlatmaz.
if (require.main === module) {
  const server = createServer();

  server.listen(PORT, () => {
    console.log(`Uygulama ${PORT} portunda calisiyor.`);
  });

  // docker stop / restart sırasında açık bağlantıları düzgün kapatmak için.
  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

module.exports = { createServer, APP_VERSION };
