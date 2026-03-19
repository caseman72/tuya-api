// Default DPS mapping for Tuya AC/climate devices (category: kt)
export const DEFAULT_DPS = {
  power: '1',
  target_temp: '24',
  current_temp: '23',
  mode: '4',
  fan_speed: '5',
  temp_unit: '19',
  target_temp_c: '2',
  current_temp_c: '3'
};

// Default temperature scale (DPS 24 uses ×10, e.g. 690 = 69.0°F)
export const DEFAULT_TEMP_SCALE = 10;

// Tuya mode strings → human-readable
export const MODE_MAP = {
  cold: 'cool',
  hot: 'heat',
};

export const MODE_REVERSE = {
  cool: 'cold',
  heat: 'hot',
};

// Fan speed mapping
export const FAN_MAP = {
  '1': 'low',
  '2': 'medium',
  '3': 'high',
  auto: 'auto',
  low: 'low',
  mid: 'medium',
  high: 'high',
};

export const FAN_REVERSE = {
  low: 'low',
  medium: 'mid',
  high: 'high',
  auto: 'auto',
};
