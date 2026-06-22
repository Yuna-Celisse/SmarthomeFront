/**
 * Format temperature with unit.
 */
export function formatTemp(value: number | null): string {
  if (value === null || value === undefined) return '-- °C';
  return `${value.toFixed(1)} °C`;
}

/**
 * Format humidity with unit.
 */
export function formatHumidity(value: number | null): string {
  if (value === null || value === undefined) return '-- %';
  return `${value.toFixed(0)} %`;
}

/**
 * Format lux value with adaptive precision.
 */
export function formatLux(value: number): string {
  if (value >= 1000) return `${(value / 1000).toFixed(2)} klx`;
  if (value >= 100) return `${value.toFixed(0)} lx`;
  return `${value.toFixed(1)} lx`;
}

/**
 * Format gyroscope deg/s with sign.
 */
export function formatGyro(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)} °/s`;
}

/**
 * Fan speed index (0-4) to display label.
 */
export function fanSpeedLabel(speed: number): string {
  const labels: Record<number, string> = {
    0: 'OFF',
    1: 'LOW',
    2: 'MED',
    3: 'HIGH',
    4: 'MAX',
  };
  return labels[speed] ?? `Level ${speed}`;
}

/**
 * Fan speed index to percentage for display.
 */
export function fanSpeedPercent(speed: number): number {
  return speed * 25;
}

/**
 * Format ISO timestamp to relative time string.
 */
export function formatRelativeTime(isoString: string | null): string {
  if (!isoString) return 'Never';
  const diff = Date.now() - new Date(isoString).getTime();
  if (diff < 1000) return 'Just now';
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  return `${Math.floor(diff / 3600000)}h ago`;
}
