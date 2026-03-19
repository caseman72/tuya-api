import TuyAPI from 'tuyapi';

// Active connections keyed by device ID
const connections = new Map();

export async function getConnection(device) {
  const existing = connections.get(device.id);
  if (existing && existing.isConnected()) {
    return existing;
  }

  // Clean up stale connection
  if (existing) {
    try { existing.disconnect(); } catch (_) {}
    connections.delete(device.id);
  }

  const tuyaDevice = new TuyAPI({
    id: device.id,
    key: device.key,
    ip: device.ip || undefined,
    version: device.version || '3.4',
    issueGetOnConnect: false,
    issueRefreshOnConnect: false,
  });

  tuyaDevice.on('error', (err) => {
    console.error(`[tuya-api] ${device.name || device.id} error:`, err.message);
  });

  tuyaDevice.on('disconnected', () => {
    connections.delete(device.id);
  });

  if (!device.ip) {
    await tuyaDevice.find({ timeout: 10 });
  }
  await tuyaDevice.connect();
  connections.set(device.id, tuyaDevice);
  return tuyaDevice;
}

export async function disconnect(deviceId) {
  const conn = connections.get(deviceId);
  if (conn) {
    try { conn.disconnect(); } catch (_) {}
    connections.delete(deviceId);
  }
}

export async function disconnectAll() {
  for (const [id, device] of connections) {
    try { device.disconnect(); } catch (_) {}
  }
  connections.clear();
}
