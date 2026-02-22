const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 3000;

function setGPS(lat, lng) {
  return new Promise((resolve, reject) => {
    const cmd = spawn('python3.13', [
      '-m', 'pymobiledevice3',
      'developer', 'dvt', 'simulate-location', 'set',
      '--', String(lat), String(lng)
    ]);
    let err = '';
    cmd.stderr.on('data', (d) => err += d.toString());
    cmd.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(err));
    });
  });
}

function resetGPS() {
  return new Promise((resolve, reject) => {
    const cmd = spawn('python3.13', [
      '-m', 'pymobiledevice3',
      'developer', 'dvt', 'simulate-location', 'clear'
    ]);
    let err = '';
    cmd.stderr.on('data', (d) => err += d.toString());
    cmd.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(err));
    });
  });
}

function checkiPhone() {
  return new Promise((resolve) => {
    const cmd = spawn('python3.13', ['-m', 'pymobiledevice3', 'list-devices']);
    let out = '';
    cmd.stdout.on('data', (d) => out += d.toString());
    cmd.on('close', () => resolve(out.trim().length > 2));
    cmd.on('error', () => resolve(false));
  });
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

  if (req.method === 'GET' && req.url === '/status') {
    const iphone = await checkiPhone().catch(() => false);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, iphone }));
    return;
  }

  if (req.method === 'POST' && req.url === '/set-gps') {
    let body = '';
    req.on('data', (chunk) => body += chunk);
    req.on('end', async () => {
      try {
        const { lat, lng } = JSON.parse(body);
        console.log(`Set GPS: ${lat}, ${lng}`);
        await setGPS(lat, lng);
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
    try {
      await resetGPS();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
    return;
  }

  res.writeHead(404); res.end('Not found');
});

server.listen(PORT, () => {
  console.log('GPS FAKER SERVER running at http://localhost:' + PORT);
  console.log('Run tunneld in another terminal: sudo python3.13 -m pymobiledevice3 remote tunneld');
});

process.on('SIGINT', async () => {
  await resetGPS().catch(() => {});
  process.exit(0);
});