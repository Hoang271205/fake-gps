let selLat = null, selLng = null;
let marker = null;

// Init map
const map = L.map('map').setView([21.0285, 105.8542], 12);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: 'OpenStreetMap',
  maxZoom: 19
}).addTo(map);

// Custom icon
const icon = L.divIcon({
  className: '',
  html: '<div style="width:14px;height:14px;border-radius:50%;background:#00ff88;border:3px solid #000;box-shadow:0 0 0 3px #00ff88,0 0 16px #00ff88;"></div>',
  iconSize: [14,14],
  iconAnchor: [7,7]
});

map.on('click', (e) => {
  pick(e.latlng.lat, e.latlng.lng);
});

function pick(lat, lng) {
  selLat = parseFloat(lat.toFixed(6));
  selLng = parseFloat(lng.toFixed(6));
  document.getElementById('dLat').textContent = selLat;
  document.getElementById('dLng').textContent = selLng;
  document.getElementById('dLat').classList.remove('empty');
  document.getElementById('dLng').classList.remove('empty');
  if (marker) map.removeLayer(marker);
  marker = L.marker([selLat, selLng], {icon}).addTo(map);
  log(`Chon: ${selLat}, ${selLng}`, 'i');
}

async function applyGPS() {
  if (!selLat) { log('Chua chon vi tri!', 'e'); return; }
  log(`Dang set GPS: ${selLat}, ${selLng}...`, 'i');
  try {
    const r = await fetch('/set-gps', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({lat: selLat, lng: selLng})
    });
    const d = await r.json();
    if (d.success) {
      log('GPS da set thanh cong!', 's');
      document.getElementById('logoDot').classList.add('active');
    } else {
      log('Loi: ' + d.error, 'e');
    }
  } catch(e) {
    log('Khong ket noi duoc server!', 'e');
  }
}

async function resetGPS() {
  log('Dang reset GPS...', 'w');
  try {
    const r = await fetch('/reset-gps', {method:'POST'});
    const d = await r.json();
    if (d.success) {
      log('GPS da reset ve that!', 's');
      document.getElementById('logoDot').classList.remove('active');
    } else {
      log('Loi: ' + d.error, 'e');
    }
  } catch(e) {
    log('Khong ket noi duoc server!', 'e');
  }
}

function applyManual() {
  const lat = parseFloat(document.getElementById('mLat').value);
  const lng = parseFloat(document.getElementById('mLng').value);
  if (isNaN(lat)||isNaN(lng)) { log('Toa do khong hop le!', 'e'); return; }
  pick(lat, lng);
  map.setView([lat, lng], 13);
  applyGPS();
}

function quickSet(lat, lng, name) {
  pick(lat, lng);
  map.setView([lat, lng], 12);
  applyGPS();
}

function log(msg, type) {
  const w = document.getElementById('logWrap');
  const t = new Date().toTimeString().slice(0,8);
  const d = document.createElement('div');
  d.className = 'log-entry';
  d.innerHTML = `<span class="log-t">${t}</span><span class="log-${type||'i'}">${msg}</span>`;
  w.appendChild(d);
  w.scrollTop = w.scrollHeight;
}

async function checkStatus() {
  try {
    const r = await fetch('/status');
    const d = await r.json();
    document.getElementById('serverDot').className = 'dot ok';
    document.getElementById('serverTxt').textContent = 'Server OK';
    document.getElementById('iphoneDot').className = d.iphone ? 'dot ok' : 'dot err';
    document.getElementById('iphoneTxt').textContent = d.iphone ? 'iPhone connected' : 'iPhone disconnected';
  } catch {
    document.getElementById('serverDot').className = 'dot err';
    document.getElementById('serverTxt').textContent = 'Server offline';
    document.getElementById('iphoneDot').className = 'dot';
    document.getElementById('iphoneTxt').textContent = 'iPhone unknown';
  }
}

log('GPS Faker started', 'i');
log('Click map to select location', 'w');
setInterval(checkStatus, 3000);
checkStatus();