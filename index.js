import { readFileSync, existsSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import { getStatus, setPower, setTemperature, setMode, setFanSpeed, setDps, scan } from './lib/climate.js';
import { disconnect, disconnectAll } from './lib/connection.js';

function loadDevicesFile(devicesPath) {
  const paths = [
    join(devicesPath, '.tuya-devices.json'),
    join(homedir(), '.config', 'tuya-api', '.tuya-devices.json'),
  ];

  const filePath = paths.find(p => existsSync(p));
  if (!filePath) return [];

  try {
    return JSON.parse(readFileSync(filePath, 'utf-8'));
  } catch (err) {
    console.error('[tuya-api] Error loading devices file:', err.message);
    return [];
  }
}

class Tuya {
  constructor(options = {}) {
    this.devicesPath = options.devicesPath || '.';

    if (options.devices && options.devices.length > 0) {
      this._devices = options.devices;
    } else {
      this._devices = loadDevicesFile(this.devicesPath);
    }
  }

  // Device lookup
  getDevices() {
    return this._devices;
  }

  getDevice(idOrName) {
    const search = (idOrName || '').toLowerCase().trim();
    return this._devices.find(d =>
      d.id === idOrName || (d.name || '').toLowerCase().trim() === search
    ) || null;
  }

  // Climate control
  async getStatus(idOrName) {
    const device = this.getDevice(idOrName);
    if (!device) throw new Error(`Device not found: ${idOrName}`);
    return getStatus(device);
  }

  async setPower(idOrName, on) {
    const device = this.getDevice(idOrName);
    if (!device) throw new Error(`Device not found: ${idOrName}`);
    return setPower(device, on);
  }

  async setTemperature(idOrName, temp) {
    const device = this.getDevice(idOrName);
    if (!device) throw new Error(`Device not found: ${idOrName}`);
    return setTemperature(device, temp);
  }

  async setMode(idOrName, mode) {
    const device = this.getDevice(idOrName);
    if (!device) throw new Error(`Device not found: ${idOrName}`);

    const result = await setMode(device, mode);

    // Sync mode to all other devices in the same mode_group
    if (device.mode_group) {
      const grouped = this._devices.filter(d =>
        d.mode_group === device.mode_group && d.id !== device.id
      );
      const synced = [];
      for (const peer of grouped) {
        try {
          await setMode(peer, mode);
          synced.push(peer.name);
        } catch (err) {
          console.error(`[tuya-api] Failed to sync mode to ${peer.name}:`, err.message);
        }
      }
      if (synced.length > 0) {
        result.synced = synced;
      }
    }

    return result;
  }

  async setFanSpeed(idOrName, speed) {
    const device = this.getDevice(idOrName);
    if (!device) throw new Error(`Device not found: ${idOrName}`);
    return setFanSpeed(device, speed);
  }

  async setDps(idOrName, dpsIndex, value) {
    const device = this.getDevice(idOrName);
    if (!device) throw new Error(`Device not found: ${idOrName}`);
    return setDps(device, dpsIndex, value);
  }

  async scan(idOrName) {
    const device = this.getDevice(idOrName);
    if (!device) throw new Error(`Device not found: ${idOrName}`);
    return scan(device);
  }

  // Get all device statuses
  async getAllStatuses() {
    const results = [];
    for (const device of this._devices) {
      try {
        const status = await getStatus(device);
        results.push(status);
      } catch (err) {
        results.push({ id: device.id, name: device.name, error: err.message });
      }
    }
    return results;
  }

  // Connection management
  async disconnect(idOrName) {
    const device = this.getDevice(idOrName);
    if (device) await disconnect(device.id);
  }

  async disconnectAll() {
    return disconnectAll();
  }
}

export default Tuya;
export { Tuya };
