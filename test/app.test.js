// Node.js'in yerleşik test runner'ı ile API testleri (ek bağımlılık gerekmez).
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createServer, APP_VERSION } = require('../app');

let server;
let baseUrl;

before(async () => {
  server = createServer();
  // Port 0: işletim sistemi boş bir port atar, böylece testler port çakışmasına girmez.
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('GET / mesaj ve versiyon dondurur', async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);

  const body = await res.json();
  assert.equal(body.message, 'Jenkins CI/CD Pipeline Basarili!');
  assert.equal(body.version, APP_VERSION);
});

test('GET /health UP dondurur', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'UP' });
});

test('Bilinmeyen endpoint 404 dondurur', async () => {
  const res = await fetch(`${baseUrl}/olmayan-sayfa`);
  assert.equal(res.status, 404);
});

test('GET disindaki metodlar 405 dondurur', async () => {
  const res = await fetch(`${baseUrl}/`, { method: 'POST' });
  assert.equal(res.status, 405);
});
