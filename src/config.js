// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults MUST stay consistent with the manifest defaults.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  // Price ($/kWh) under which the level is "low", and from which it is "high".
  low_threshold: 0.04,
  high_threshold: 0.12,
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 300,
};

const num = (value, fallback) => {
  const n = Number(value ?? fallback);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * Merge the user config with the defaults, forcing the types (a form can send
 * strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    low_threshold: num(raw.low_threshold, DEFAULT_CONFIG.low_threshold),
    high_threshold: num(raw.high_threshold, DEFAULT_CONFIG.high_threshold),
    poll_frequency: num(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
  };
}

export const PRICE_LEVELS = { LOW: 'low', NORMAL: 'normal', HIGH: 'high' };

/** Level of a price: low below the low threshold, high from the high one. */
export function priceLevel(price, config) {
  if (price === null || price === undefined) return null;
  if (price < config.low_threshold) return PRICE_LEVELS.LOW;
  if (price >= config.high_threshold) return PRICE_LEVELS.HIGH;
  return PRICE_LEVELS.NORMAL;
}
