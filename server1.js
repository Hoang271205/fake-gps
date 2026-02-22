const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 3000;

// Danh sach thiet bi - tu dong detect
let devices = [];

function listDevices() {
  return new Promise((resolve) => {
    const cmd = spawn('python3.13', ['-m', 'pymobiledevice3', 'list-devices']);
    let out = '';
    cmd.stdout.on('data', (d) => out += d.toString());
    cmd.on('close', () => {
      try {
        const parsed = JSON.parse(out);
        devices = Array.isArray(parsed) ? parsed : [];
      } catch {
        // fallback: moi dong la 1 udid
        devices = out.trim().split('\n').filter(Boolean);
      }
      resolve(devices);
    });
    cmd.on('error', () => resolve([]));
  });
}

function runGPSCommand(udid, args) {
  return new Promise((resolve, reject) => {
    const baseArgs = udid
      ? ['-m', 'pymobiledevice3', '--udid', udid, ...args]
      : ['-m', 'pymobiledevice3', ...args];

    const cmd = spawn('python3.13', baseArgs);
    let err = '';
    cmd.stderr.on('data', (d) => err += d.toString());
    cmd.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(err));
    });
  });
}

function setGPS(lat, lng, udid) {
  return runGPSCommand(udid, [
    'developer', 'dvt', 'simulate-location', 'set',
    '--', String(lat), String(lng)
  ]);
}

function resetGPS(udid) {
  return runGPSCommand(udid, [
    'developer', 'dvt', 'simulate-location', 'clear'
  ]);
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }

  if (req.method === 'GET' && req.url === '/') {
    const html = fs.readFileSync(path.join(__dirname, 'index.html'));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  // Tra ve danh sach thiet bi
  if (req.method === 'GET' && req.url === '/status') {
    const devs = await listDevices();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, iphone: devs.length > 0, devices: devs }));
    return;
  }

  if (req.method === 'POST' && req.url === '/set-gps') {
    let body = '';
    req.on('data', (chunk) => body += chunk);
    req.on('end', async () => {
      try {
        const { lat, lng, udid } = JSON.parse(body);
        console.log(`Set GPS [${udid || 'default'}]: ${lat}, ${lng}`);
        await setGPS(lat, lng, udid);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (err) {
        console.error('Error:', err.message);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: err.message }));
      }
    });
    return;
  }

  if (req.method === 'POST' && req.url === '/reset-gps') {
    let body = '';
    req.on('data', (chunk) => body += chunk);
    req.on('end', async () => {
      try {
        const { udid } = JSON.parse(body || '{}');
        await resetGPS(udid);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: err.message }));
      }
    });
    return;
  }

  res.writeHead(404); res.end('Not found');
});

server.listen(PORT, () => {
  console.log('GPS FAKER SERVER running at http://localhost:' + PORT);
  console.log('Run tunneld: sudo python3.13 -m pymobiledevice3 remote tunneld');
});

process.on('SIGINT', async () => {
  await resetGPS().catch(() => {});
  process.exit(0);
});