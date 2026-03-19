import { getConnection } from './connection.js';
import { DEFAULT_DPS, DEFAULT_TEMP_SCALE, MODE_MAP, MODE_REVERSE, FAN_MAP, FAN_REVERSE } from './dps.js';

function getDps(device) {
  return { ...DEFAULT_DPS, ...(device.dps || {}) };
}

function getScale(device) {
  return device.temp_scale || DEFAULT_TEMP_SCALE;
}

export async function getStatus(device) {
  const conn = await getConnection(device);
  const dps = getDps(device);
  const scale = getScale(device);

  const data = await conn.get({ schema: true });
  const values = data.dps || data;

  const tempUnit = values[dps.temp_unit] || 'f';
  const useFahrenheit = tempUnit === 'f' || tempUnit === 'F';

  const rawTarget = useFahrenheit ? values[dps.target_temp] : values[dps.target_temp_c];
  const rawCurrent = useFahrenheit ? values[dps.current_temp] : values[dps.current_temp_c];

  const rawMode = values[dps.mode];
  const rawFan = values[dps.fan_speed];

  return {
    id: device.id,
    name: device.name,
    is_on: values[dps.power] === true,
    target_temperature: rawTarget != null ? rawTarget / scale : null,
    current_temperature: rawCurrent != null ? rawCurrent : null,
    temp_unit: useFahrenheit ? 'F' : 'C',
    mode: MODE_MAP[rawMode] || rawMode || null,
    fan_speed: FAN_MAP[rawFan] || rawFan || null,
    raw_dps: values
  };
}

export async function setPower(device, on) {
  const conn = await getConnection(device);
  const dps = getDps(device);

  await conn.set({ dps: parseInt(dps.power), set: on });
  return { success: true, device: device.name, power: on ? 'on' : 'off' };
}

export async function setTemperature(device, temp) {
  const conn = await getConnection(device);
  const dps = getDps(device);
  const scale = getScale(device);

  const scaledTemp = Math.round(temp * scale);
  await conn.set({ dps: parseInt(dps.target_temp), set: scaledTemp });
  return { success: true, device: device.name, target_temperature: temp };
}

export async function setMode(device, mode) {
  const conn = await getConnection(device);
  const dps = getDps(device);

  const tuyaMode = MODE_REVERSE[mode] || mode;
  await conn.set({ dps: parseInt(dps.mode), set: tuyaMode });
  return { success: true, device: device.name, mode };
}

export async function setFanSpeed(device, speed) {
  const conn = await getConnection(device);
  const dps = getDps(device);

  const tuyaSpeed = FAN_REVERSE[speed] || speed;
  await conn.set({ dps: parseInt(dps.fan_speed), set: tuyaSpeed });
  return { success: true, device: device.name, fan_speed: speed };
}

export async function setDps(device, dpsIndex, value) {
  const conn = await getConnection(device);
  await conn.set({ dps: parseInt(dpsIndex), set: value });
  return { success: true, device: device.name, dps: dpsIndex, value };
}

export async function scan(device) {
  const conn = await getConnection(device);

  const data = await conn.get({ schema: true });
  let refreshData = null;
  try {
    refreshData = await conn.refresh({ schema: true });
  } catch (_) {}

  return { id: device.id, name: device.name, status: data, refresh: refreshData };
}
