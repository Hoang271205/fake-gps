const { spawn, exec } = require('child_process');

const FAKE_LOCATION = {
  latitude: 21.007684,
  longitude: 105.851784,
};

function runCommand(args) {
  return new Promise((resolve, reject) => {
    const cmd = spawn('python3.13', args);
    let output = '';
    let errorOutput = '';

    cmd.stdout.on('data', (data) => {
      output += data.toString();
      console.log(data.toString().trim());
    });

    cmd.stderr.on('data', (data) => {
      errorOutput += data.toString();
      const msg = data.toString().trim();
      if (msg) console.log(msg);
    });

    cmd.on('close', (code) => {
      if (code === 0) resolve(output);
      else reject(new Error(errorOutput));
    });
  });
}

async function setFakeGPS() {
  console.log('🚀 Đang set GPS giả trên iPhone...');
  console.log(`📍 Vị trí: ${FAKE_LOCATION.latitude}, ${FAKE_LOCATION.longitude}\n`);

  try {
    await runCommand([
      '-m', 'pymobiledevice3',
      'developer', 'dvt', 'simulate-location', 'set',
      '--',
      String(FAKE_LOCATION.latitude),
      String(FAKE_LOCATION.longitude)
    ]);

    console.log('\n✅ GPS đã set thành công!');
    console.log('   Mở Google Maps hoặc Instagram trên iPhone để kiểm tra.');
    console.log('\n   Nhấn Ctrl+C để reset về GPS thật...');
  } catch (err) {
    console.log('\n❌ Lỗi! Kiểm tra lại:');
    console.log('   1. Terminal khác đang chạy: sudo python3.13 -m pymobiledevice3 remote tunneld');
    console.log('   2. Developer Mode đã bật trên iPhone chưa?');
    console.log('   3. iPhone đang kết nối USB với Mac chưa?');
  }
}

// Reset GPS khi Ctrl+C
process.on('SIGINT', () => {
  console.log('\n🔄 Đang reset GPS về thật...');
  const reset = spawn('python3.13', [
    '-m', 'pymobiledevice3',
    'developer', 'dvt', 'simulate-location', 'clear'
  ]);
  reset.on('close', () => {
    console.log('✅ GPS đã reset về vị trí thật!');
    process.exit(0);
  });
});

// Giữ process sống
setInterval(() => {}, 1000);

setFakeGPS();