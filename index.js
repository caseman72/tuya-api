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
    return setMode(device, mode);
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
